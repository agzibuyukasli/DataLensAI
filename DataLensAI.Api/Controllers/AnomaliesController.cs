using DataLensAI.Api.DTOs;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace DataLensAI.Api.Controllers;

[ApiController]
[Route("api/anomalies")]
public class AnomaliesController(AnomalyDetectionService anomalyDetectionService) : ControllerBase
{
    [HttpPost("detect")]
    [RequestSizeLimit(CsvService.MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = CsvService.MaxRequestBytes,
        MemoryBufferThreshold = 64 * 1024)]
    [ServiceFilter(typeof(CsvUploadFormFilter))]
    [ProducesResponseType<AnomalyDetectionResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status413PayloadTooLarge)]
    public async Task<IActionResult> Detect([FromForm] AnomalyDetectionRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await anomalyDetectionService.DetectAsync(request.File, request.ColumnName, cancellationToken));
        }
        catch (CsvValidationException exception)
        {
            return StatusCode(exception.StatusCode, new { message = exception.Message });
        }
    }
}
