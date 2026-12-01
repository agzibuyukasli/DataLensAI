namespace DataLensAI.Api.DTOs;

public record AnomalyRecord(int RowNumber, double Value, bool IsAnomaly, double? Score);

public record AnomalyDetectionResponse(
    string Method,
    string DecisionRule,
    string ColumnName,
    int RowCount,
    int AnalyzedRecordCount,
    int MissingValueCount,
    int AnomalyCount,
    int MinimumRequiredRecords,
    double Median,
    double Mad,
    double? Threshold,
    string? Warning,
    IReadOnlyList<AnomalyRecord> Records);
