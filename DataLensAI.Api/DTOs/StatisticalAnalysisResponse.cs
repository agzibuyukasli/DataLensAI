namespace DataLensAI.Api.DTOs;

public record NumericStatistics(double Mean, double Median, double Minimum,
    double Maximum, double StandardDeviation);

public record ColumnStatistics(
    string ColumnName,
    string DetectedType,
    int ValidValueCount,
    int MissingValueCount,
    int NonNumericValueCount,
    NumericStatistics? Statistics,
    string? Reason);

public record StatisticalAnalysisResponse(int RowCount, int ColumnCount,
    IReadOnlyList<ColumnStatistics> Columns);
