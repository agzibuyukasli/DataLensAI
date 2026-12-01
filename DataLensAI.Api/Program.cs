using DataLensAI.Api.Data;
using DataLensAI.Api.Controllers;
using DataLensAI.Api.Services;
using DataLensAI.Api.OpenApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

var builder = WebApplication.CreateBuilder(args);

const string developmentCorsPolicy = "DevelopmentFrontend";
if (builder.Environment.IsDevelopment())
{
    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
    builder.Services.AddCors(options => options.AddPolicy(developmentCorsPolicy, policy =>
        policy.WithOrigins(allowedOrigins).WithMethods("GET", "POST").WithHeaders("Accept", "Content-Type")));
}

builder.Services.AddControllers();
builder.Services.AddSwaggerGen(options => options.OperationFilter<MultivariateFormOperationFilter>());
builder.Services.AddScoped<CsvService>();
builder.Services.AddScoped<QualityAnalysisService>();
builder.Services.AddScoped<StatisticalAnalysisService>();
builder.Services.AddScoped<AnomalyDetectionService>();
builder.Services.AddScoped<MultivariateAnomalyService>();
builder.Services.AddScoped<CsvUploadFormFilter>();

// Keep temporary multipart buffers inside this project; ASP.NET Core disposes them after each request.
var uploadTempDirectory = Path.Combine(builder.Environment.ContentRootPath, ".upload-temp");
Directory.CreateDirectory(uploadTempDirectory);
Environment.SetEnvironmentVariable("ASPNETCORE_TEMP", uploadTempDirectory);
builder.Services.AddDbContext<AppDbContext>((services, options) =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"));

    // CanConnectAsync catches connection exceptions; log their details on the server.
    var logger = services.GetRequiredService<ILogger<AppDbContext>>();
    options.LogTo(
        (eventId, _) => eventId == RelationalEventId.ConnectionError,
        eventData =>
        {
            var connectionError = (ConnectionErrorEventData)eventData;
            logger.LogError(connectionError.Exception, "SQL Server connection failed.");
        });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseRouting();
if (app.Environment.IsDevelopment())
{
    app.UseCors(developmentCorsPolicy);
}

app.UseAuthorization();

app.MapControllers();

app.Run();

public partial class Program;
