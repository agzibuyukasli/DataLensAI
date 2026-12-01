using System.Globalization;
using DataLensAI.Api.DTOs;

namespace DataLensAI.Api.Services;

// Statistical outlier labeling only: no machine learning, model training or database access.
public class AnomalyDetectionService(CsvService csvService)
{
    public const int MinimumValidRecordCount = 10;
    public const double ModifiedZThreshold = 3.5;
    private const double ModifiedZFactor = 0.6745;

    public async Task<AnomalyDetectionResponse> DetectAsync(IFormFile file, string columnName,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(columnName))
            throw new CsvValidationException("Lütfen analiz edilecek sütunu belirtin.");

        var selectedIndex = -1;
        var selectedName = string.Empty;
        var rowNumber = 1; // The header is logical CSV record 1.
        var missingCount = 0;
        var values = new List<(int RowNumber, double Value)>();
        var metadata = await csvService.ReadValidatedAsync(file,
            headers =>
            {
                for (var index = 0; index < headers.Count; index++)
                {
                    if (!string.Equals(headers[index].Trim(), columnName.Trim(), StringComparison.OrdinalIgnoreCase))
                        continue;
                    selectedIndex = index;
                    selectedName = headers[index];
                    break;
                }
                if (selectedIndex < 0)
                    throw new CsvValidationException("Belirtilen sütun CSV başlıklarında bulunamadı.");
            },
            record =>
            {
                rowNumber++;
                var text = record[selectedIndex];
                if (string.IsNullOrWhiteSpace(text))
                {
                    missingCount++;
                    return;
                }
                if (!double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out var value)
                    || !double.IsFinite(value))
                    throw new CsvValidationException(
                        $"Seçilen sütunda {rowNumber}. CSV kaydı geçerli sonlu sayı içermiyor. Ondalık ayırıcı olarak nokta kullanın.");
                values.Add((rowNumber, value));
            }, cancellationToken);

        if (values.Count < MinimumValidRecordCount)
            throw new CsvValidationException(
                $"Anomali analizi için eksik hücreler hariç en az {MinimumValidRecordCount} geçerli sayısal kayıt gerekir; dosyada {values.Count} kayıt var.");

        var sorted = values.Select(record => record.Value).Order().ToArray();
        var median = Median(sorted);
        // A few extreme deviations can overflow double. Sorting still places those at the end;
        // the median absolute deviation of finite observations remains representable.
        var deviations = sorted.Select(value => Math.Abs(value - median)).Order().ToArray();
        var mad = Median(deviations);
        var isConstant = sorted[0] == sorted[^1];
        var zeroMad = mad == 0;
        var rule = !zeroMad ? "modified-z-score" : isConstant ? "constant-values" : "zero-mad-median-deviation";
        string? warning = !zeroMad ? null : isConstant
            ? "Bütün geçerli değerler aynı; değişkenlik yok. MAD sıfır olduğundan Z-skoru tanımsızdır ve skorlar null döner."
            : "MAD sıfır; Z-skoru hesaplanamadı. Medyandan farklı değerler ayrı bir kuralla anomali adayı işaretlendi. Küçük ölçüm farkları da işaretlenebilir; sonuçları inceleyin.";

        var records = new List<AnomalyRecord>(values.Count);
        var anomalyCount = 0;
        var scoreOverflow = false;
        foreach (var record in values)
        {
            cancellationToken.ThrowIfCancellationRequested();
            double? score = null;
            bool isAnomaly;
            if (zeroMad)
            {
                // Do not invent an epsilon denominator or silently label the minority normal.
                isAnomaly = record.Value != median;
            }
            else
            {
                var calculated = CalculateScore(record.Value, median, mad);
                isAnomaly = calculated > ModifiedZThreshold;
                if (double.IsFinite(calculated)) score = calculated;
                else scoreOverflow = true;
            }
            if (isAnomaly) anomalyCount++;
            records.Add(new AnomalyRecord(record.RowNumber, record.Value, isAnomaly, score));
        }
        if (scoreOverflow)
            warning = "Bazı skorlar sayısal gösterim sınırını aştı; bu kayıtlar anomali adayıdır ve skorları null döner.";

        return new AnomalyDetectionResponse("median-mad", rule, selectedName, metadata.RowCount,
            values.Count, missingCount, anomalyCount, MinimumValidRecordCount, median, mad,
            zeroMad ? null : ModifiedZThreshold, warning, records);
    }

    private static double CalculateScore(double value, double median, double mad)
    {
        var deviation = Math.Abs(value - median);
        if (double.IsFinite(deviation))
        {
            var ratio = deviation / mad;
            return double.IsFinite(ratio) ? ModifiedZFactor * ratio : (ModifiedZFactor * deviation) / mad;
        }

        // Opposite-sign extreme values may overflow subtraction even when their ratio is finite.
        var scale = Math.Max(Math.Abs(value), Math.Abs(median));
        return (ModifiedZFactor * Math.Abs(value / scale - median / scale)) / (mad / scale);
    }

    private static double Median(double[] sorted)
    {
        var middle = sorted.Length / 2;
        if (sorted.Length % 2 == 1) return sorted[middle];
        var first = sorted[middle - 1];
        var second = sorted[middle];
        var sum = first + second;
        return double.IsFinite(sum) ? sum / 2 : first / 2 + second / 2;
    }
}
