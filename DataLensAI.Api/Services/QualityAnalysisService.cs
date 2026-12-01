using DataLensAI.Api.DTOs;

namespace DataLensAI.Api.Services;

public class QualityAnalysisService(CsvService csvService)
{
    public async Task<QualityAnalysisResponse> AnalyzeAsync(IFormFile file,
        CancellationToken cancellationToken)
    {
        string[] headers = [];
        long[] missingByColumn = [];
        long missingCellCount = 0;
        var duplicateRowCount = 0;
        var uniqueRows = new HashSet<string[]>(new RowComparer());

        var metadata = await csvService.ReadValidatedAsync(file,
            names =>
            {
                headers = names.ToArray();
                missingByColumn = new long[headers.Length];
            },
            values =>
            {
                for (var column = 0; column < values.Count; column++)
                {
                    if (!string.IsNullOrWhiteSpace(values[column])) continue;
                    missingByColumn[column]++;
                    missingCellCount++;
                }

                // Retain each distinct parsed row, with exact field boundaries and values.
                if (!uniqueRows.Add(values.ToArray())) duplicateRowCount++;
            }, cancellationToken);

        var totalCellCount = (long)metadata.RowCount * metadata.ColumnCount;
        var missingPercentage = Math.Round(100.00m * missingCellCount / totalCellCount,
            2, MidpointRounding.AwayFromZero);

        return new QualityAnalysisResponse(metadata.RowCount, metadata.ColumnCount,
            totalCellCount, missingCellCount, missingPercentage, duplicateRowCount,
            headers.Select((name, index) => new ColumnMissingValues(name, missingByColumn[index])).ToArray());
    }

    private sealed class RowComparer : IEqualityComparer<string[]>
    {
        public bool Equals(string[]? first, string[]? second) =>
            ReferenceEquals(first, second) ||
            (first is not null && second is not null &&
             first.SequenceEqual(second, StringComparer.Ordinal));

        public int GetHashCode(string[] values)
        {
            var hash = new HashCode();
            foreach (var value in values) hash.Add(value, StringComparer.Ordinal);
            return hash.ToHashCode();
        }
    }
}
