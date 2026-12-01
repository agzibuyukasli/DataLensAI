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

public class AnomalyDetectionTests
{
    [Fact]
    public async Task Ordinary_values_are_not_flagged_and_scores_match_modified_z()
    {
        var result = await Detect(Csv(Enumerable.Range(1, 11).Select(value => (double)value)));
        Assert.Equal("median-mad", result.Method);
        Assert.Equal("modified-z-score", result.DecisionRule);
        Assert.Equal(6, result.Median);
        Assert.Equal(3, result.Mad);
        Assert.Equal(3.5, result.Threshold);
        Assert.Equal(11, result.AnalyzedRecordCount);
        Assert.Equal(0, result.AnomalyCount);
        Assert.Null(result.Warning);
        Assert.All(result.Records, record => Assert.False(record.IsAnomaly));
        Assert.Equal(0.6745 * 5 / 3, result.Records[0].Score!.Value, 12);
        Assert.Equal(2, result.Records[0].RowNumber);
        Assert.Equal(12, result.Records[^1].RowNumber);
    }

    [Fact]
    public async Task Clear_high_and_low_outliers_are_detected()
    {
        foreach (var outlier in new double[] { 100, -100 })
        {
            var result = await Detect(Csv(Enumerable.Range(1, 9).Select(value => (double)value).Append(outlier)));
            Assert.Equal(1, result.AnomalyCount);
            var flagged = Assert.Single(result.Records, record => record.IsAnomaly);
            Assert.Equal(outlier, flagged.Value);
            Assert.True(flagged.Score > 3.5);
            Assert.Equal(11, flagged.RowNumber);
        }
    }

    [Theory]
    [InlineData(5.18, false)]
    [InlineData(5.2, true)]
    public async Task Uses_documented_threshold(double value, bool expected)
    {
        var result = await Detect(Csv(new double[] { -1, -1, -1, 0, 0, 0, 1, 1, 1, value }));
        Assert.Equal(0, result.Median);
        Assert.Equal(1, result.Mad);
        Assert.Equal(expected, result.Records[^1].IsAnomaly);
    }

    [Fact]
    public async Task Constant_values_are_normal_but_have_no_invented_z_score()
    {
        var result = await Detect(Csv(Enumerable.Repeat(7.0, 10)));
        Assert.Equal("constant-values", result.DecisionRule);
        Assert.Equal(0, result.Mad);
        Assert.Equal(0, result.AnomalyCount);
        Assert.Null(result.Threshold);
        Assert.NotNull(result.Warning);
        Assert.All(result.Records, record =>
        {
            Assert.False(record.IsAnomaly);
            Assert.Null(record.Score);
        });
    }

    [Theory]
    [InlineData(100)]
    [InlineData(-100)]
    [InlineData(10.000000000000002)]
    public async Task Zero_mad_with_minority_deviation_does_not_silently_label_everything_normal(double different)
    {
        var result = await Detect(Csv(Enumerable.Repeat(10.0, 9).Append(different)));
        Assert.Equal(0, result.Mad);
        Assert.Equal("zero-mad-median-deviation", result.DecisionRule);
        Assert.Null(result.Threshold);
        Assert.NotNull(result.Warning);
        Assert.Equal(1, result.AnomalyCount);
        Assert.True(result.Records[^1].IsAnomaly);
        Assert.All(result.Records, record => Assert.Null(record.Score));
    }

    [Fact]
    public async Task Missing_values_are_excluded_without_renumbering_csv_records()
    {
        var csv = "Name;Score\nskip;\nskip;   \n" +
            string.Join('\n', Enumerable.Range(1, 10).Select(value => $"name;{value}"));
        var result = await Detect(csv, " score ");
        Assert.Equal("Score", result.ColumnName);
        Assert.Equal(12, result.RowCount);
        Assert.Equal(10, result.AnalyzedRecordCount);
        Assert.Equal(2, result.MissingValueCount);
        Assert.Equal(4, result.Records[0].RowNumber);
        Assert.Equal(13, result.Records[^1].RowNumber);
    }

    [Fact]
    public async Task Multiline_fields_do_not_change_logical_record_numbers()
    {
        var csv = "Name;Score\n" + string.Join('\n', Enumerable.Range(1, 10)
            .Select(value => $"\"private\ntext\";{value}"));
        var result = await Detect(csv);
        Assert.Equal(2, result.Records[0].RowNumber);
        Assert.Equal(11, result.Records[^1].RowNumber);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(9)]
    public async Task Too_few_valid_values_returns_explanatory_error(int validCount)
    {
        var csv = "Name;Score\n" + string.Join('\n', Enumerable.Range(0, 12)
            .Select(index => index < validCount ? $"name;{index}" : "name;"));
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect(csv));
        Assert.Equal(400, error.StatusCode);
        Assert.Contains("en az 10", error.Message);
    }

    [Theory]
    [InlineData("NA")]
    [InlineData("null")]
    [InlineData("N/A")]
    [InlineData("NaN")]
    [InlineData("Infinity")]
    [InlineData("-Infinity")]
    [InlineData("1e309")]
    [InlineData("PRIVATE_TEXT")]
    [InlineData("1,5")]
    public async Task Non_numeric_nonempty_cells_are_rejected_without_echoing_values(string invalid)
    {
        var csv = "Name;Score\n" + string.Join('\n', Enumerable.Range(1, 10).Select(value => $"name;{value}"))
            + $"\nname;{invalid}";
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect(csv));
        Assert.Equal(400, error.StatusCode);
        Assert.Contains("sonlu sayı", error.Message);
        Assert.DoesNotContain(invalid, error.Message);
    }

    [Theory]
    [InlineData("")]
    [InlineData(" ")]
    [InlineData("Unknown")]
    public async Task Invalid_column_is_rejected(string column)
    {
        var error = await Assert.ThrowsAsync<CsvValidationException>(() =>
            Detect(Csv(Enumerable.Range(1, 10).Select(value => (double)value)), column));
        Assert.Equal(400, error.StatusCode);
    }

    [Fact]
    public async Task Parsing_is_invariant_and_accepts_utf8_bom_and_decimal_points()
    {
        var original = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("tr-TR");
            var result = await Detect("\uFEFFScore\n" + string.Join('\n', Enumerable.Range(1, 10)
                .Select(value => (value / 2.0).ToString(CultureInfo.InvariantCulture))));
            Assert.Equal(10, result.AnalyzedRecordCount);
            Assert.Equal(2.75, result.Median);
        }
        finally { CultureInfo.CurrentCulture = original; }
    }

    [Fact]
    public async Task Extreme_values_do_not_create_nonfinite_json_fields()
    {
        var result = await Detect(Csv(new[] { -double.MaxValue, -double.MaxValue, -1e308,
            -1e308, 1e308, 1e308, 1e308, double.MaxValue, double.MaxValue, double.MaxValue }));
        Assert.True(double.IsFinite(result.Median));
        Assert.True(double.IsFinite(result.Mad));
        Assert.True(result.Mad > 0);
        Assert.All(result.Records, record => Assert.True(record.Score is null || double.IsFinite(record.Score.Value)));
        JsonSerializer.Serialize(result);
    }

    [Fact]
    public async Task Score_overflow_is_reported_as_null_without_hiding_the_outlier()
    {
        var result = await Detect(Csv(Enumerable.Range(1, 9).Select(value => value * 1e-300).Append(1e308)));
        Assert.True(result.Mad > 0);
        Assert.True(result.Records[^1].IsAnomaly);
        Assert.Null(result.Records[^1].Score);
        Assert.NotNull(result.Warning);
        JsonSerializer.Serialize(result);
    }

    [Fact]
    public async Task Endpoint_accepts_file_and_column_without_database_access_or_sensitive_logs()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        var csv = "Name,Score\n" + string.Join('\n', Enumerable.Range(1, 9)
            .Select(value => $"PRIVATE_CELL,{value}")) + "\nPRIVATE_CELL,987654321.25";
        using var form = Form(csv, "Score");
        using var response = await client.PostAsync("/api/anomalies/detect", form);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = (await response.Content.ReadFromJsonAsync<AnomalyDetectionResponse>())!;
        Assert.Equal(10, result.AnalyzedRecordCount);
        Assert.Equal(1, result.AnomalyCount);
        Assert.Equal(987654321.25, result.Records[^1].Value);
        Assert.DoesNotContain("PRIVATE_CELL", await response.Content.ReadAsStringAsync());
        Assert.DoesNotContain(factory.LoggedMessages, message =>
            message.Contains("PRIVATE_CELL") || message.Contains("987654321.25"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Theory]
    [InlineData("")]
    [InlineData("A,A\n1,2")]
    [InlineData("A,B\n1")]
    [InlineData("A,B;C\n1,2;3")]
    public async Task Existing_csv_validation_behavior_is_preserved(string csv)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(csv, "Score");
        using var response = await client.PostAsync("/api/anomalies/detect", form);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    [InlineData("Unknown")]
    public async Task Missing_or_invalid_column_field_returns_400(string? column)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(Csv(Enumerable.Range(1, 10).Select(value => (double)value)), column);
        using var response = await client.PostAsync("/api/anomalies/detect", form);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(131072)]
    public async Task Oversized_uploads_return_413(int extraBytes)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(new string('x', (int)CsvService.MaxFileBytes + extraBytes), "Score");
        using var response = await client.PostAsync("/api/anomalies/detect", form);
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
    }

    [Fact]
    public async Task Bad_encoding_extension_and_missing_file_return_400()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var encoding = new MultipartFormDataContent();
        encoding.Add(new ByteArrayContent([65, 10, 0xFF]), "file", "test.csv");
        encoding.Add(new StringContent("Score"), "columnName");
        using var extension = Form("Score\n1", "Score", "test.exe");
        using var missing = new MultipartFormDataContent();
        missing.Add(new StringContent("Score"), "columnName");
        foreach (var content in new[] { encoding, extension, missing })
        {
            using var response = await client.PostAsync("/api/anomalies/detect", content);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
    }

    [Fact]
    public async Task Swagger_exposes_both_file_and_column_name()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var swagger = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var schema = swagger.RootElement.GetProperty("paths").GetProperty("/api/anomalies/detect")
            .GetProperty("post").GetProperty("requestBody").GetProperty("content")
            .GetProperty("multipart/form-data").GetProperty("schema");
        if (schema.TryGetProperty("$ref", out var reference))
            schema = swagger.RootElement.GetProperty("components").GetProperty("schemas")
                .GetProperty(reference.GetString()!.Split('/').Last());
        var properties = schema.GetProperty("properties");
        Assert.Equal("binary", properties.GetProperty("file").GetProperty("format").GetString());
        Assert.Equal("string", properties.GetProperty("columnName").GetProperty("type").GetString());
    }

    private static string Csv(IEnumerable<double> values) => "Score\n" + string.Join('\n',
        values.Select(value => value.ToString("R", CultureInfo.InvariantCulture)));

    private static async Task<AnomalyDetectionResponse> Detect(string csv, string column = "Score")
    {
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(csv));
        return await new AnomalyDetectionService(new CsvService()).DetectAsync(
            new FormFile(stream, 0, stream.Length, "file", "test.csv"), column, CancellationToken.None);
    }

    private static MultipartFormDataContent Form(string csv, string? column, string name = "test.csv")
    {
        var form = new MultipartFormDataContent();
        form.Add(new ByteArrayContent(Encoding.UTF8.GetBytes(csv)), "file", name);
        if (column is not null) form.Add(new StringContent(column), "columnName");
        return form;
    }
}
