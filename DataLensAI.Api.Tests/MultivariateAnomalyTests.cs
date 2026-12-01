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

public class MultivariateAnomalyTests
{
    [Fact]
    public async Task Real_mlnet_pca_finds_a_broken_multivariate_relationship()
    {
        var result = await Detect(Baseline(outlier: true));
        Assert.Equal("ML.NET Randomized PCA", result.Method);
        Assert.Equal("5.0.1", result.PackageVersion);
        Assert.Equal("exploratory-in-sample", result.AnalysisMode);
        Assert.Equal(new[] { "X", "Y" }, result.UsedColumns);
        Assert.Equal(1, result.Rank);
        Assert.Equal(42, result.Seed);
        Assert.Equal(101, result.AnalyzedRecordCount);
        Assert.Equal(50, result.MinimumRequiredRecords);
        Assert.True(result.Records[^1].IsAnomaly);
        Assert.True(result.Records[^1].Score > result.Threshold);
        Assert.Equal(102, result.Records[^1].RowNumber);
        Assert.Equal(result.AnomalyCount, result.Records.Count(record => record.IsAnomaly == true));
        Assert.Contains(result.Warnings, warning => warning.Contains("keşifsel"));
    }

    [Fact]
    public async Task Ordinary_correlated_data_is_mostly_normal()
    {
        var result = await Detect(Baseline());
        Assert.True(result.Records.Count(record => record.IsAnomaly == false) >= 90);
        Assert.All(result.Records, CheckScore);
    }

    [Fact]
    public async Task Fixed_seed_produces_repeatable_scores()
    {
        var first = await Detect(Baseline(outlier: true));
        var second = await Detect(Baseline(outlier: true));
        Assert.Equal(first.Records, second.Records);
    }

    [Fact]
    public async Task Threshold_is_configurable_and_applied_to_actual_mlnet_scores()
    {
        var result = await Detect(Baseline(), threshold: 0.1);
        Assert.Equal(0.1, result.Threshold);
        Assert.All(result.Records, record =>
        {
            if (record.Score is not null) Assert.Equal(record.Score > 0.1, record.IsAnomaly);
            else Assert.Null(record.IsAnomaly);
        });
    }

    [Fact]
    public async Task Constant_columns_are_reported_and_excluded()
    {
        var csv = Baseline().Replace("X,Y", "X,Y,Fixed");
        csv = string.Join('\n', csv.Split('\n').Select((line, index) => index == 0 ? line : line + ",7"));
        var result = await Detect(csv, ["X", "Y", "Fixed"]);
        Assert.Equal(new[] { "X", "Y" }, result.UsedColumns);
        var excluded = Assert.Single(result.ExcludedColumns);
        Assert.Equal("Fixed", excluded.ColumnName);
        Assert.Contains("sabit", excluded.Reason);
    }

    [Fact]
    public async Task Fewer_than_two_variable_columns_is_an_error()
    {
        var csv = "X,Y\n" + string.Join('\n', Enumerable.Range(0, 50).Select(value => $"{value},7"));
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect(csv));
        Assert.Contains("en az iki", error.Message);
    }

    [Fact]
    public async Task Missing_rows_are_excluded_without_imputation_or_renumbering()
    {
        var csv = Baseline(50).Replace("X,Y\n", "X,Y\n,1\n1,\n,\n2, \n ,2\n");
        var result = await Detect(csv);
        Assert.Equal(55, result.RowCount);
        Assert.Equal(50, result.AnalyzedRecordCount);
        Assert.Equal(5, result.ExcludedRecordCount);
        Assert.Equal(7, result.Records[0].RowNumber);
        Assert.Equal(56, result.Records[^1].RowNumber);
    }

    [Theory]
    [InlineData(2)]
    [InlineData(49)]
    public async Task Too_few_complete_records_is_an_error(int count)
    {
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect(Baseline(count)));
        Assert.Contains("en az 50", error.Message);
    }

    [Fact]
    public async Task Minimum_policy_uses_number_of_retained_columns()
    {
        var names = Enumerable.Range(0, 6).Select(value => $"C{value}").ToArray();
        var csv = string.Join(',', names) + "\n" + string.Join('\n', Enumerable.Range(0, 59)
            .Select(row => string.Join(',', Enumerable.Range(0, 6).Select(column => row + column))));
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect(csv, names));
        Assert.Contains("en az 60", error.Message);
    }

    [Theory]
    [InlineData("NA")]
    [InlineData("null")]
    [InlineData("N/A")]
    [InlineData("NaN")]
    [InlineData("Infinity")]
    [InlineData("1e309")]
    [InlineData("PRIVATE_VALUE")]
    public async Task Non_numeric_and_nonfinite_values_are_rejected_even_in_incomplete_rows(string invalid)
    {
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect(Baseline() + $"\n,{invalid}"));
        Assert.Contains("sonlu sayı", error.Message);
        Assert.DoesNotContain(invalid, error.Message);
    }

    [Fact]
    public async Task All_missing_rows_return_an_explanatory_error()
    {
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Detect("X,Y\n,\n,\n"));
        Assert.Contains("dolu olan kayıt bulunamadı", error.Message);
    }

    [Fact]
    public async Task Column_names_are_trimmed_case_insensitive_and_must_be_unique()
    {
        var result = await Detect(Baseline(), [" x ", "y"]);
        Assert.Equal(new[] { "X", "Y" }, result.UsedColumns);
        foreach (var columns in new[] { new[] { "X" }, new[] { "X", " x " }, new[] { "X", "UNKNOWN" }, new[] { "X", " " } })
            await Assert.ThrowsAsync<CsvValidationException>(() => Detect(Baseline(), columns));
    }

    [Theory]
    [InlineData(-0.1)]
    [InlineData(1.1)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public async Task Invalid_thresholds_are_rejected(double threshold) =>
        await Assert.ThrowsAsync<CsvValidationException>(() => Detect(Baseline(), threshold: threshold));

    [Fact]
    public async Task Double_standardization_handles_different_units_and_huge_raw_values()
    {
        var csv = "X;Y\n" + string.Join('\n', Enumerable.Range(0, 100).Select(index =>
        {
            var x = (index - 49.5) / 10;
            var y = 2 * x + (index % 3 - 1) * 0.03;
            return (x * 1e300).ToString("R", CultureInfo.InvariantCulture) + ";" +
                (y * 1e-300).ToString("R", CultureInfo.InvariantCulture);
        }));
        var result = await Detect(csv);
        Assert.Equal(100, result.AnalyzedRecordCount);
        Assert.All(result.Records, CheckScore);
        Assert.True(result.Records.Count(record => record.Score is not null) > 90);
    }

    [Fact]
    public async Task Nonfinite_scores_are_unknown_and_not_silently_normal()
    {
        var rows = Enumerable.Range(1, 25).SelectMany(index =>
        {
            var x = (double)index;
            var y = 2 * x + (index % 2 == 0 ? 0.1 : -0.1);
            return new[] { (x, y), (-x, -y) };
        });
        var csv = "X,Y\n" + string.Join('\n', rows.Select(row =>
            row.Item1.ToString("R", CultureInfo.InvariantCulture) + "," + row.Item2.ToString("R", CultureInfo.InvariantCulture))) + "\n0,0";
        var result = await Detect(csv);
        Assert.Null(result.Records[^1].Score);
        Assert.Null(result.Records[^1].IsAnomaly);
        Assert.True(result.UnscoredRecordCount > 0);
        Assert.Equal(result.UnscoredRecordCount, result.Records.Count(record => record.Score is null));
        Assert.All(result.Records, CheckScore);
        foreach (var record in result.Records.Where(record => record.Score is null))
        {
            Assert.Null(record.IsAnomaly);
            Assert.NotNull(record.Reason);
        }
        JsonSerializer.Serialize(result);
    }

    [Fact]
    public async Task Http_endpoint_accepts_repeated_column_fields_without_database_or_sensitive_logs()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        var csv = Baseline(outlier: true).Replace("X,Y", "X,Y,Private");
        csv = string.Join('\n', csv.Split('\n').Select((line, index) => index == 0 ? line : line + ",PRIVATE_CELL_VALUE"));
        using var form = Form(csv);
        using var response = await client.PostAsync("/api/anomalies/multivariate", form);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = (await response.Content.ReadFromJsonAsync<MultivariateAnomalyResponse>())!;
        Assert.True(result.Records[^1].IsAnomaly);
        Assert.Empty(factory.SavedDatasets);
        Assert.DoesNotContain("PRIVATE_CELL_VALUE", await response.Content.ReadAsStringAsync());
        Assert.DoesNotContain(factory.LoggedMessages, message => message.Contains("PRIVATE_CELL_VALUE"));
    }

    [Theory]
    [InlineData("")]
    [InlineData("X,Y\n1")]
    [InlineData("X,X\n1,2")]
    public async Task Existing_csv_errors_remain_400(string csv)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(csv);
        using var response = await client.PostAsync("/api/anomalies/multivariate", form);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(131072)]
    public async Task Oversized_requests_remain_413(int extraBytes)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(new string('x', (int)CsvService.MaxFileBytes + extraBytes));
        using var response = await client.PostAsync("/api/anomalies/multivariate", form);
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
    }

    [Fact]
    public async Task Swagger_exposes_file_column_array_and_threshold()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var swagger = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var media = swagger.RootElement.GetProperty("paths").GetProperty("/api/anomalies/multivariate")
            .GetProperty("post").GetProperty("requestBody").GetProperty("content")
            .GetProperty("multipart/form-data");
        Assert.True(media.GetProperty("encoding").GetProperty("columnNames").GetProperty("explode").GetBoolean());
        var schema = media.GetProperty("schema");
        if (schema.TryGetProperty("$ref", out var reference))
            schema = swagger.RootElement.GetProperty("components").GetProperty("schemas")
                .GetProperty(reference.GetString()!.Split('/').Last());
        var properties = schema.GetProperty("properties");
        Assert.Equal("binary", properties.GetProperty("file").GetProperty("format").GetString());
        Assert.Equal("array", properties.GetProperty("columnNames").GetProperty("type").GetString());
        Assert.Equal("number", properties.GetProperty("threshold").GetProperty("type").GetString());
    }

    private static void CheckScore(MultivariateAnomalyRecord record)
    {
        if (record.Score is not null)
        {
            Assert.True(float.IsFinite(record.Score.Value));
            Assert.True(record.Score >= 0);
            Assert.NotNull(record.IsAnomaly);
        }
        else Assert.Null(record.IsAnomaly);
    }

    private static string Baseline(int count = 100, bool outlier = false)
    {
        var csv = "X,Y\n" + string.Join('\n', Enumerable.Range(0, count).Select(index =>
        {
            var x = (index - (count - 1) / 2.0) / 10;
            var y = 2 * x + (index % 3 - 1) * 0.03;
            return x.ToString("R", CultureInfo.InvariantCulture) + "," + y.ToString("R", CultureInfo.InvariantCulture);
        }));
        return outlier ? csv + "\n0,20" : csv;
    }

    private static async Task<MultivariateAnomalyResponse> Detect(string csv, string[]? columns = null, double threshold = 0.5)
    {
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(csv));
        return await new MultivariateAnomalyService(new CsvService()).DetectAsync(
            new FormFile(stream, 0, stream.Length, "file", "test.csv"), columns ?? ["X", "Y"], threshold, CancellationToken.None);
    }

    private static MultipartFormDataContent Form(string csv)
    {
        var form = new MultipartFormDataContent();
        form.Add(new ByteArrayContent(Encoding.UTF8.GetBytes(csv)), "file", "test.csv");
        form.Add(new StringContent("X"), "columnNames");
        form.Add(new StringContent("Y"), "columnNames");
        return form;
    }
}
