using DataLensAI.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DataLensAI.Api.Controllers;

[ApiController]
[Route("api/health/database")]
public class DatabaseHealthController(
    AppDbContext dbContext,
    IWebHostEnvironment environment,
    ILogger<DatabaseHealthController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        if (!environment.IsDevelopment())
        {
            return NotFound();
        }

        try
        {
            if (await dbContext.Database.CanConnectAsync(cancellationToken))
            {
                return Ok(new { status = "connected", database = dbContext.Database.GetDbConnection().Database });
            }

            logger.LogWarning("Database connectivity check failed.");
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Database connectivity check could not be completed.");
        }

        return StatusCode(StatusCodes.Status503ServiceUnavailable,
            new { status = "unavailable" });
    }
}
