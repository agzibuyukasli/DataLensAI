using DataLensAI.Api.DTOs;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace DataLensAI.Api.Controllers;

[ApiController]
[Route("api/anomalies/multivariate")]
public class MultivariateAnomaliesController(MultivariateAnomalyService service) : ControllerBase
{
    [HttpPost]
    [RequestSizeLimit(CsvService.MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = CsvService.MaxRequestBytes, MemoryBufferThreshold = 64 * 1024)]
    [ServiceFilter(typeof(CsvUploadFormFilter))]
    [ProducesResponseType<MultivariateAnomalyResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status413PayloadTooLarge)]
    public async Task<IActionResult> Detect([FromForm] MultivariateAnomalyRequest request, CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await service.DetectAsync(request.File, request.ColumnNames, request.Threshold, cancellationToken));
        }
        catch (CsvValidationException exception)
        {
            return StatusCode(exception.StatusCode, new { message = exception.Message });
        }
    }
}
