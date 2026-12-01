using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using DataLensAI.Api.DTOs;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Http;
using Xunit;

namespace DataLensAI.Api.Tests;

public class StatisticalAnalysisTests
{
    [Theory]
    [InlineData("Score\n1\n2\n3\n4\n", 4, 2.5, 2.5, 1, 4, 1.118033988749895)]
    [InlineData("Score\n9\n1\n5\n", 3, 5, 5, 1, 9, 3.265986323710904)]
    [InlineData("Score\n7\n", 1, 7, 7, 7, 7, 0)]
    [InlineData("Score\n-2\n0\n2\n", 3, 0, 0, -2, 2, 1.632993161855452)]
    [InlineData("Score\n0\n0\n", 2, 0, 0, 0, 0, 0)]
    public async Task Calculates_population_statistics(string csv, int count,
        double mean, double median, double minimum, double maximum, double deviation)
    {
        var column = Assert.Single((await Analyze(csv)).Columns);
        Assert.Equal("numeric", column.DetectedType);
        Assert.Equal(count, column.ValidValueCount);
        Assert.Equal(0, column.MissingValueCount);
        Assert.Equal(0, column.NonNumericValueCount);
        Assert.Null(column.Reason);
        var statistics = Assert.IsType<NumericStatistics>(column.Statistics);
        Close(mean, statistics.Mean);
        Close(median, statistics.Median);
        Assert.Equal(minimum, statistics.Minimum);
        Assert.Equal(maximum, statistics.Maximum);
        Close(deviation, statistics.StandardDeviation);
    }

    [Fact]
    public async Task Empty_and_whitespace_cells_are_excluded_from_statistics()
    {
        var response = await Analyze("Name;Score\nAli;2\nVeli;\nAyşe;   \nEce;4\n");
        Assert.Equal(4, response.RowCount);
        Assert.Equal(2, response.ColumnCount);
        var column = response.Columns[1];
        Assert.Equal("Score", column.ColumnName);
        Assert.Equal(2, column.ValidValueCount);
        Assert.Equal(2, column.MissingValueCount);
        Assert.Equal(new NumericStatistics(3, 3, 2, 4, 1), column.Statistics);
        Assert.Equal("text", response.Columns[0].DetectedType);
        Assert.Null(response.Columns[0].Statistics);
        Assert.NotNull(response.Columns[0].Reason);
    }

    [Fact]
    public async Task All_missing_column_has_no_statistics_or_division_by_zero()
    {
        var column = (await Analyze("Name,Score\nAli,\nVeli,\" \"\n")).Columns[1];
        Assert.Equal("empty", column.DetectedType);
        Assert.Equal(0, column.ValidValueCount);
        Assert.Equal(2, column.MissingValueCount);
        Assert.Equal(0, column.NonNumericValueCount);
        Assert.Null(column.Statistics);
        Assert.NotNull(column.Reason);
    }

    [Theory]
    [InlineData("NA")]
    [InlineData("null")]
    [InlineData("N/A")]
    [InlineData("NaN")]
    [InlineData("Infinity")]
    [InlineData("-Infinity")]
    [InlineData("1e309")]
    [InlineData("word")]
    [InlineData("1,234")]
    [InlineData("1,5")]
    public async Task Any_invalid_nonempty_value_makes_the_whole_column_text(string invalid)
    {
        var column = (await Analyze($"Name;Value\na;1\nb;{invalid}\nc;2\nd;\n")).Columns[1];
        Assert.Equal("text", column.DetectedType);
        Assert.Equal(2, column.ValidValueCount);
        Assert.Equal(1, column.NonNumericValueCount);
        Assert.Equal(1, column.MissingValueCount);
        Assert.Null(column.Statistics);
        Assert.NotNull(column.Reason);
        Assert.DoesNotContain(invalid, column.Reason!);
    }

    [Fact]
    public async Task Invariant_decimal_and_exponent_parsing_is_independent_of_turkish_culture()
    {
        var original = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("tr-TR");
            var column = Assert.Single((await Analyze("Score\n1.5\n  +2.5  \n3e0\n")).Columns);
            Assert.Equal("numeric", column.DetectedType);
            Close(7.0 / 3, column.Statistics!.Mean);
            Assert.Equal(2.5, column.Statistics.Median);
        }
        finally { CultureInfo.CurrentCulture = original; }
    }

    [Fact]
    public async Task Quoted_comma_decimal_is_text_instead_of_a_thousands_value()
    {
        var column = (await Analyze("Name,Score\nAli,\"1,5\"\n")).Columns[1];
        Assert.Equal("text", column.DetectedType);
        Assert.Null(column.Statistics);
    }

    [Theory]
    [InlineData("1e308\n1.2e308\n", 1.1e308, 1.1e308, 1e307)]
    [InlineData("-1e308\n1e308\n", 0, 0, 1e308)]
    [InlineData("1.7976931348623157e308\n1.7976931348623157e308\n", double.MaxValue, double.MaxValue, 0)]
    [InlineData("-1.7976931348623157e308\n1.7976931348623157e308\n", 0, 0, double.MaxValue)]
    [InlineData("1000000000001\n1000000000002\n1000000000003\n", 1000000000002, 1000000000002, 0.816496580927726)]
    [InlineData("-1e16\n1\n1e16\n", 0.3333333333333333, 1, 8.16496580927726e15)]
    [InlineData("-1e-300\n1e-300\n", 0, 0, 1e-300)]
    public async Task Extreme_values_and_small_spreads_produce_stable_finite_results(
        string rows, double mean, double median, double deviation)
    {
        var statistics = Assert.Single((await Analyze("Score\n" + rows)).Columns).Statistics!;
        Assert.True(double.IsFinite(statistics.Mean));
        Assert.True(double.IsFinite(statistics.Median));
        Assert.True(double.IsFinite(statistics.StandardDeviation));
        Close(mean, statistics.Mean);
        Close(median, statistics.Median);
        Close(deviation, statistics.StandardDeviation);
    }

    [Fact]
    public async Task Utf8_bom_semicolon_headers_and_single_value_with_missing_cells_work()
    {
        var response = await Analyze("\uFEFFAd;Ölçüm\nAyşe;1.25\nAli;\n");
        Assert.Equal("Ölçüm", response.Columns[1].ColumnName);
        Assert.Equal(1, response.Columns[1].ValidValueCount);
        Assert.Equal(1, response.Columns[1].MissingValueCount);
        Assert.Equal(new NumericStatistics(1.25, 1.25, 1.25, 1.25, 0), response.Columns[1].Statistics);
    }

    [Fact]
    public async Task Endpoint_returns_200_without_resolving_dbcontext_or_logging_cells()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form("Name,Score\nPRIVATE_STATISTICS_CELL,2\nPRIVATE_STATISTICS_CELL,4\n");
        using var response = await client.PostAsync("/api/statistics/analyze", form);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = (await response.Content.ReadFromJsonAsync<StatisticalAnalysisResponse>())!;
        Assert.Equal(2, result.RowCount);
        Assert.Equal(2, result.ColumnCount);
        Assert.Equal("text", result.Columns[0].DetectedType);
        Assert.Equal(new NumericStatistics(3, 3, 2, 4, 1), result.Columns[1].Statistics);
        Assert.DoesNotContain("PRIVATE_STATISTICS_CELL", await response.Content.ReadAsStringAsync());
        Assert.DoesNotContain(factory.LoggedMessages, message => message.Contains("PRIVATE_STATISTICS_CELL"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Extreme_numeric_statistics_serialize_as_json_numbers()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form("Score\n-1.7976931348623157e308\n1.7976931348623157e308\n");
        using var response = await client.PostAsync("/api/statistics/analyze", form);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var statistics = json.RootElement.GetProperty("columns")[0].GetProperty("statistics");
        foreach (var field in statistics.EnumerateObject())
            Assert.True(double.IsFinite(field.Value.GetDouble()));
    }

    [Theory]
    [InlineData("")]
    [InlineData("A,B\n")]
    [InlineData("A,a\n1,2\n")]
    [InlineData(",B\n1,2\n")]
    [InlineData("A,B\n1\n")]
    [InlineData("A,B;C\n1,2;3\n")]
    [InlineData("A,B\n\"unclosed,PRIVATE_STATISTICS_CELL")]
    public async Task Statistics_preserves_quality_validation_errors(string csv)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var statisticsForm = Form(csv);
        using var qualityForm = Form(csv);
        using var statistics = await client.PostAsync("/api/statistics/analyze", statisticsForm);
        using var quality = await client.PostAsync("/api/quality/analyze", qualityForm);
        Assert.Equal(HttpStatusCode.BadRequest, statistics.StatusCode);
        Assert.Equal(quality.StatusCode, statistics.StatusCode);
        Assert.Equal(await quality.Content.ReadAsStringAsync(), await statistics.Content.ReadAsStringAsync());
        Assert.DoesNotContain(factory.LoggedMessages, message => message.Contains("PRIVATE_STATISTICS_CELL"));
    }

    [Theory]
    [InlineData(1)]
    [InlineData(131072)]
    public async Task Oversized_files_return_413(int extraBytes)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(new string('x', (int)CsvService.MaxFileBytes + extraBytes));
        using var response = await client.PostAsync("/api/statistics/analyze", form);
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
    }

    [Fact]
    public async Task Invalid_utf8_wrong_extension_and_missing_file_return_400()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var invalidEncoding = new MultipartFormDataContent();
        invalidEncoding.Add(new ByteArrayContent([65, 10, 0xFF]), "file", "a.csv");
        using var wrongExtension = Form("Score\n1\n", "a.exe");
        using var missing = new MultipartFormDataContent();
        foreach (var form in new[] { invalidEncoding, wrongExtension, missing })
        {
            using var response = await client.PostAsync("/api/statistics/analyze", form);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
    }

    [Fact]
    public async Task Swagger_exposes_statistics_file_upload()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var swagger = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var schema = swagger.RootElement.GetProperty("paths").GetProperty("/api/statistics/analyze")
            .GetProperty("post").GetProperty("requestBody").GetProperty("content")
            .GetProperty("multipart/form-data").GetProperty("schema");
        if (schema.TryGetProperty("$ref", out var reference))
            schema = swagger.RootElement.GetProperty("components").GetProperty("schemas")
                .GetProperty(reference.GetString()!.Split('/').Last());
        Assert.Equal("binary", schema.GetProperty("properties").GetProperty("file").GetProperty("format").GetString());
    }

    private static async Task<StatisticalAnalysisResponse> Analyze(string csv)
    {
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(csv));
        return await new StatisticalAnalysisService(new CsvService()).AnalyzeAsync(
            new FormFile(stream, 0, stream.Length, "file", "statistics.csv"), CancellationToken.None);
    }

    private static MultipartFormDataContent Form(string csv, string name = "statistics.csv")
    {
        var form = new MultipartFormDataContent();
        form.Add(new ByteArrayContent(Encoding.UTF8.GetBytes(csv)), "file", name);
        return form;
    }

    private static void Close(double expected, double actual)
    {
        if (expected == 0) Assert.Equal(0, actual);
        else Assert.InRange(Math.Abs((actual - expected) / expected), 0, 1e-12);
    }
}
