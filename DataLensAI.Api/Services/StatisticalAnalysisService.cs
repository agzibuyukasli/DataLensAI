using System.Globalization;
using DataLensAI.Api.DTOs;

namespace DataLensAI.Api.Services;

public class StatisticalAnalysisService(CsvService csvService)
{
    public async Task<StatisticalAnalysisResponse> AnalyzeAsync(IFormFile file,
        CancellationToken cancellationToken)
    {
        ColumnAccumulator[] columns = [];
        var metadata = await csvService.ReadValidatedAsync(file,
            headers => columns = headers.Select(name => new ColumnAccumulator(name)).ToArray(),
            values =>
            {
                for (var index = 0; index < values.Count; index++)
                    columns[index].Add(values[index]);
            }, cancellationToken);

        var results = new List<ColumnStatistics>(columns.Length);
        foreach (var column in columns)
        {
            cancellationToken.ThrowIfCancellationRequested();
            results.Add(column.Complete());
        }
        return new StatisticalAnalysisResponse(metadata.RowCount, metadata.ColumnCount, results);
    }

    private sealed class ColumnAccumulator(string name)
    {
        private readonly List<double> values = [];
        private int missingCount;
        private int validCount;
        private int nonNumericCount;

        public void Add(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                missingCount++;
                return;
            }
            // Float allows decimal points and exponents, but not thousands separators.
            if (!double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out var value)
                || !double.IsFinite(value))
            {
                nonNumericCount++;
                values.Clear();
                return;
            }
            validCount++;
            // A mixed column will never need a median or other numerical statistics.
            if (nonNumericCount == 0) values.Add(value);
        }

        public ColumnStatistics Complete()
        {
            if (nonNumericCount > 0)
                return new ColumnStatistics(name, "text", validCount, missingCount, nonNumericCount, null,
                    "Boş olmayan bütün hücreler geçerli sonlu sayı değil; bu sütun için istatistik hesaplanmadı.");
            if (validCount == 0)
                return new ColumnStatistics(name, "empty", 0, missingCount, 0, null,
                    "Sütunun bütün hücreleri eksik; sayısal değer bulunamadı.");

            values.Sort();
            var minimum = values[0];
            var maximum = values[^1];
            var middle = values.Count / 2;
            var median = values.Count % 2 == 1 ? values[middle]
                : Midpoint(values[middle - 1], values[middle]);

            // Centering preserves small differences near a large common offset.
            // Scaling keeps differences and their squares bounded, including +/- double.MaxValue.
            var origin = Midpoint(minimum, maximum);
            var scale = Math.Max(Math.Abs(minimum - origin), Math.Abs(maximum - origin));
            var mean = minimum;
            var standardDeviation = 0.0;
            if (scale > 0)
            {
                double sum = 0, correction = 0;
                foreach (var value in values)
                    AddCompensated((value - origin) / scale, ref sum, ref correction);
                var normalizedMean = (sum + correction) / values.Count;
                mean = Math.Clamp(origin + normalizedMean * scale, minimum, maximum);

                double squaredSum = 0, squaredCorrection = 0;
                foreach (var value in values)
                {
                    var difference = (value - origin) / scale - normalizedMean;
                    AddCompensated(difference * difference, ref squaredSum, ref squaredCorrection);
                }
                // Population variance divides by n. The normalized SD cannot exceed 1;
                // clamping removes rounding overshoot before multiplying by a huge scale.
                standardDeviation = Math.Min(1, Math.Sqrt(Math.Max(0,
                    (squaredSum + squaredCorrection) / values.Count))) * scale;
            }

            return new ColumnStatistics(name, "numeric", validCount, missingCount, 0,
                new NumericStatistics(mean, median, minimum, maximum, standardDeviation), null);
        }
    }

    private static double Midpoint(double first, double second)
    {
        var sum = first + second;
        return double.IsFinite(sum) ? sum / 2 : first / 2 + second / 2;
    }

    private static void AddCompensated(double value, ref double sum, ref double correction)
    {
        var next = sum + value;
        correction += Math.Abs(sum) >= Math.Abs(value)
            ? (sum - next) + value
            : (value - next) + sum;
        sum = next;
    }
}
