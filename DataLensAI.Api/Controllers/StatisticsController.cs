using DataLensAI.Api.DTOs;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace DataLensAI.Api.Controllers;

[ApiController]
[Route("api/statistics")]
public class StatisticsController(StatisticalAnalysisService statisticalAnalysisService) : ControllerBase
{
    [HttpPost("analyze")]
    [RequestSizeLimit(CsvService.MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = CsvService.MaxRequestBytes,
        MemoryBufferThreshold = 64 * 1024)]
    [ServiceFilter(typeof(CsvUploadFormFilter))]
    [ProducesResponseType<StatisticalAnalysisResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status413PayloadTooLarge)]
    public async Task<IActionResult> Analyze([FromForm] DatasetUploadRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await statisticalAnalysisService.AnalyzeAsync(request.File, cancellationToken));
        }
        catch (CsvValidationException exception)
        {
            return StatusCode(exception.StatusCode, new { message = exception.Message });
        }
    }
}
