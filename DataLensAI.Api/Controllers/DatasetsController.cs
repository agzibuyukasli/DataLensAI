using DataLensAI.Api.Data;
using DataLensAI.Api.DTOs;
using DataLensAI.Api.Models;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DataLensAI.Api.Controllers;

[ApiController]
[Route("api/datasets")]
public class DatasetsController(CsvService csvService, AppDbContext dbContext,
    ILogger<DatasetsController> logger) : ControllerBase
{
    [HttpPost("upload")]
    [RequestSizeLimit(CsvService.MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = CsvService.MaxRequestBytes,
        MemoryBufferThreshold = 64 * 1024)]
    [ServiceFilter(typeof(CsvUploadFormFilter))]
    [ProducesResponseType<DatasetResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status413PayloadTooLarge)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> Upload([FromForm] DatasetUploadRequest request,
        CancellationToken cancellationToken)
    {
        CsvMetadata metadata;
        try
        {
            metadata = await csvService.ValidateAsync(request.File, cancellationToken);
        }
        catch (CsvValidationException exception)
        {
            return StatusCode(exception.StatusCode, new { message = exception.Message });
        }

        var dataset = new Dataset
        {
            FileName = metadata.FileName,
            RowCount = metadata.RowCount,
            ColumnCount = metadata.ColumnCount,
            UploadedAt = DateTime.UtcNow,
            Status = "Uploaded"
        };
        dbContext.Datasets.Add(dataset);
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
        {
            logger.LogError(exception, "Dataset metadata could not be saved.");
            return StatusCode(503, new { message = "Dosya bilgileri kaydedilemedi. Lütfen daha sonra tekrar deneyin." });
        }

        return StatusCode(StatusCodes.Status201Created, new DatasetResponse(dataset.Id,
            dataset.FileName, dataset.RowCount, dataset.ColumnCount, dataset.UploadedAt, dataset.Status));
    }
}
