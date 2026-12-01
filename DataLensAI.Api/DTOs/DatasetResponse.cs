namespace DataLensAI.Api.DTOs;

public record DatasetResponse(int Id, string FileName, int RowCount, int ColumnCount,
    DateTime UploadedAt, string Status);
