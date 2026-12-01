namespace DataLensAI.Api.DTOs;

public record ExcludedPcaColumn(string ColumnName, string Reason);

public record MultivariateAnomalyRecord(int RowNumber, bool? IsAnomaly, float? Score, string? Reason);

public record MultivariateAnomalyResponse(
    string Method,
    string PackageVersion,
    string AnalysisMode,
    IReadOnlyList<string> UsedColumns,
    IReadOnlyList<ExcludedPcaColumn> ExcludedColumns,
    int Rank,
    int Seed,
    int RowCount,
    int AnalyzedRecordCount,
    int ExcludedRecordCount,
    int UnscoredRecordCount,
    int MinimumRequiredRecords,
    int AnomalyCount,
    double Threshold,
    IReadOnlyList<string> Warnings,
    IReadOnlyList<MultivariateAnomalyRecord> Records);
