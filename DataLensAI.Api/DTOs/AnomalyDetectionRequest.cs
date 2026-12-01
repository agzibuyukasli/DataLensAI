using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

namespace DataLensAI.Api.DTOs;

public class AnomalyDetectionRequest : DatasetUploadRequest
{
    [Required(ErrorMessage = "Lütfen columnName alanında analiz edilecek sütunu belirtin.")]
    [FromForm(Name = "columnName")]
    public string ColumnName { get; set; } = string.Empty;
}
