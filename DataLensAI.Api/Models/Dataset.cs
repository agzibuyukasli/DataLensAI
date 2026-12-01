namespace DataLensAI.Api.Models;

public class Dataset
{
    public int Id { get; set; }

    public required string FileName { get; set; }

    public int RowCount { get; set; }

    public int ColumnCount { get; set; }

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    public string Status { get; set; } = "Uploaded";
}
