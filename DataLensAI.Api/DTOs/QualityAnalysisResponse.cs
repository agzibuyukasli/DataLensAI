namespace DataLensAI.Api.DTOs;

public record ColumnMissingValues(string ColumnName, long MissingCellCount);

public record QualityAnalysisResponse(
    int RowCount,
    int ColumnCount,
    long TotalCellCount,
    long MissingCellCount,
    decimal MissingCellPercentage,
    int DuplicateRowCount,
    IReadOnlyList<ColumnMissingValues> MissingByColumn);
