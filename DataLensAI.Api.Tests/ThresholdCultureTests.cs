using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using DataLensAI.Api.Controllers;
using DataLensAI.Api.DTOs;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace DataLensAI.Api.Tests;

public class ThresholdCultureTests
{
    [Theory]
    [MemberData(nameof(ValidThresholdCases))]
    public async Task Valid_threshold_binds_identically_in_both_request_cultures(
        string culture, string? threshold, double expected)
    {
        await using var factory = new CultureApiFactory(culture) { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(threshold);
        using var response = await client.PostAsync("/api/anomalies/multivariate", form);
        Assert.Equal(culture, factory.ObservedCulture);
        Assert.Equal(expected, factory.ObservedThreshold);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<MultivariateAnomalyResponse>();
        Assert.Equal(expected, result!.Threshold);
        Assert.Equal(60, result.AnalyzedRecordCount);
        Assert.Equal(1, result.Rank);
        Assert.All(result.Records.Where(record => record.Score is not null),
            record => Assert.Equal(record.Score > expected, record.IsAnomaly));
        Assert.Empty(factory.SavedDatasets);
    }

    public static IEnumerable<object?[]> ValidThresholdCases()
    {
        foreach (var culture in new[] { "tr-TR", "en-US" })
        foreach (var (text, expected) in new (string?, double)[]
        {
            ("0.5", 0.5), ("0.125", 0.125), ("5e-1", 0.5), ("5E-1", 0.5),
            (" 0.5 ", 0.5), ("0", 0), ("1", 1), ("+0.5", 0.5),
            ("5e-2", 0.05), ("0.5000000001", 0.5000000001), (null, 0.5)
        }) yield return [culture, text, expected];
    }

    [Theory]
    [MemberData(nameof(InvalidThresholdCases))]
    public async Task Invalid_threshold_is_400_with_safe_field_error(string culture, string threshold)
    {
        await using var factory = new CultureApiFactory(culture) { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(threshold);
        using var response = await client.PostAsync("/api/anomalies/multivariate", form);
        Assert.Equal(culture, factory.ObservedCulture);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(body);
        Assert.NotEmpty(json.RootElement.GetProperty("errors").GetProperty("threshold").EnumerateArray());
        Assert.DoesNotContain("PRIVATE_INVALID_THRESHOLD", body);
        Assert.DoesNotContain(factory.LoggedMessages, message => message.Contains("PRIVATE_INVALID_THRESHOLD"));
        Assert.Empty(factory.SavedDatasets);
    }

    public static IEnumerable<object[]> InvalidThresholdCases()
    {
        foreach (var culture in new[] { "tr-TR", "en-US" })
        foreach (var text in new[]
        {
            "", " ", "PRIVATE_INVALID_THRESHOLD", "NaN", "Infinity", "-Infinity", "1e309",
            "-0.1", "1.1", "0,5", "1,000", "1 000", "0.5.0", "0,000.5", "--0.5", "0.5e", "0x1"
        }) yield return [culture, text];
    }

    [Theory]
    [InlineData("tr-TR")]
    [InlineData("en-US")]
    public async Task Repeated_threshold_values_are_rejected_as_ambiguous(string culture)
    {
        await using var factory = new CultureApiFactory(culture) { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        foreach (var duplicate in new[] { "0.5", "0.6" })
        {
            using var form = Form("0.5"); form.Add(new StringContent(duplicate), "threshold");
            using var response = await client.PostAsync("/api/anomalies/multivariate", form);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            Assert.True(json.RootElement.GetProperty("errors").TryGetProperty("threshold", out _));
        }
        Assert.Empty(factory.SavedDatasets);
    }

    [Theory]
    [InlineData("tr-TR")]
    [InlineData("en-US")]
    public async Task Omitted_form_field_keeps_default_and_is_not_taken_from_query(string culture)
    {
        await using var factory = new CultureApiFactory(culture) { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(null);
        using var response = await client.PostAsync("/api/anomalies/multivariate?threshold=0.2", form);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(0.5, factory.ObservedThreshold);
        var result = await response.Content.ReadFromJsonAsync<MultivariateAnomalyResponse>();
        Assert.Equal(0.5, result!.Threshold);
    }

    [Fact]
    public async Task Swagger_keeps_optional_numeric_threshold_default_and_range()
    {
        await using var factory = new CultureApiFactory("tr-TR") { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var json = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var schema = json.RootElement.GetProperty("paths").GetProperty("/api/anomalies/multivariate")
            .GetProperty("post").GetProperty("requestBody").GetProperty("content").GetProperty("multipart/form-data").GetProperty("schema");
        if (schema.TryGetProperty("$ref", out var reference))
            schema = json.RootElement.GetProperty("components").GetProperty("schemas").GetProperty(reference.GetString()!.Split('/').Last());
        var threshold = schema.GetProperty("properties").GetProperty("threshold");
        Assert.Equal("number", threshold.GetProperty("type").GetString());
        Assert.Equal(0.5, threshold.GetProperty("default").GetDouble());
        Assert.Equal(0, threshold.GetProperty("minimum").GetDouble());
        Assert.Equal(1, threshold.GetProperty("maximum").GetDouble());
        if (schema.TryGetProperty("required", out var required))
            Assert.DoesNotContain(required.EnumerateArray(), item => item.GetString() == "threshold");
    }

    private static MultipartFormDataContent Form(string? threshold)
    {
        var form = new MultipartFormDataContent();
        var csv = "X,Y\n" + string.Join('\n', Enumerable.Range(1, 60).Select(i => $"{i},{2 * i + i % 3}"));
        form.Add(new StringContent(csv), "file", "synthetic-threshold.csv");
        form.Add(new StringContent("X"), "columnNames");
        form.Add(new StringContent("Y"), "columnNames");
        if (threshold is not null) form.Add(new StringContent(threshold), "threshold");
        return form;
    }

    private sealed class CultureApiFactory(string culture) : UploadApiFactory
    {
        public string? ObservedCulture { get; set; }
        public double? ObservedThreshold { get; set; }
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.ConfigureServices(services =>
            {
                services.AddSingleton<IStartupFilter>(new RequestCultureFilter(culture));
                services.Configure<MvcOptions>(options => options.Filters.Add(new BindingProbe(this)));
            });
        }
    }

    // Test-only request-local culture. No application/global/default culture changes.
    private sealed class RequestCultureFilter(string culture) : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use(async (context, nextMiddleware) =>
            {
                var before = CultureInfo.CurrentCulture;
                var beforeUi = CultureInfo.CurrentUICulture;
                try
                {
                    CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo(culture);
                    CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo(culture);
                    await nextMiddleware(context);
                }
                finally { CultureInfo.CurrentCulture = before; CultureInfo.CurrentUICulture = beforeUi; }
            });
            next(app);
        };
    }

    private sealed class BindingProbe(CultureApiFactory factory) : IActionFilter, IOrderedFilter
    {
        public int Order => -3000; // Observe binding before ApiController's invalid-model filter.
        public void OnActionExecuting(ActionExecutingContext context)
        {
            if (context.Controller is not MultivariateAnomaliesController) return;
            factory.ObservedCulture = CultureInfo.CurrentCulture.Name;
            factory.ObservedThreshold = context.ActionArguments.Values.OfType<MultivariateAnomalyRequest>().FirstOrDefault()?.Threshold;
        }
        public void OnActionExecuted(ActionExecutedContext context) { }
    }
}
