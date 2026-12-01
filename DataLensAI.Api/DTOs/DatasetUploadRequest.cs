using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

namespace DataLensAI.Api.DTOs;

public class DatasetUploadRequest
{
    [Required(ErrorMessage = "Lütfen file alanından bir CSV dosyası seçin.")]
    [FromForm(Name = "file")]
    public IFormFile File { get; set; } = null!;
}
