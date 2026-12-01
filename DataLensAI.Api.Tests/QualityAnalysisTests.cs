using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using DataLensAI.Api.DTOs;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Http;
using Xunit;

namespace DataLensAI.Api.Tests;

public class QualityAnalysisTests
{
    [Fact]
    public async Task Counts_missing_cells_including_whitespace_and_duplicates()
    {
        var result = await Analyze("Name,Score\nAli,\nAyşe,   \nAli,\nVeli,90\n");

        Assert.Equal(4, result.RowCount);
        Assert.Equal(2, result.ColumnCount);
        Assert.Equal(8, result.TotalCellCount);
        Assert.Equal(3, result.MissingCellCount);
        Assert.Equal(37.50m, result.MissingCellPercentage);
        Assert.Equal(1, result.DuplicateRowCount);
        Assert.Equal(new[] { new ColumnMissingValues("Name", 0), new ColumnMissingValues("Score", 3) },
            result.MissingByColumn);
    }

    [Fact]
    public async Task Semicolon_csv_supports_utf8_bom_quotes_and_multiline_values()
    {
        var result = await Analyze("\uFEFFName;Note;Score\nAyşe;\"a,b\nc\";\nAyşe;\"a,b\nc\";\nAli;ok;10\n");
        Assert.Equal(3, result.RowCount);
        Assert.Equal(3, result.ColumnCount);
        Assert.Equal(9, result.TotalCellCount);
        Assert.Equal(2, result.MissingCellCount);
        Assert.Equal(22.22m, result.MissingCellPercentage);
        Assert.Equal(1, result.DuplicateRowCount);
        Assert.Equal(new long[] { 0, 0, 2 }, result.MissingByColumn.Select(column => column.MissingCellCount));
    }

    [Theory]
    [InlineData("A,B\nx,1\nx,1\nx,1\nx,1\n", 3)]
    [InlineData("StudentId,Score\n1,10\n1,20\n2,10\n", 0)]
    [InlineData("A,B\nx,1\nX,1\n x,1\nx ,1\n", 0)]
    [InlineData("A,B\na|b,c\na,b|c\n", 0)]
    [InlineData("A,B\n\"x\",1\nx,1\n", 1)]
    [InlineData("A,B\n,1\n\" \",1\n", 0)]
    [InlineData("A,B\n1,2\n2,1\n", 0)]
    [InlineData("Name\nAli\nAli\nVeli\n", 1)]
    public async Task Compares_all_parsed_fields_with_exact_case_and_whitespace(string csv, int duplicates)
    {
        Assert.Equal(duplicates, (await Analyze(csv)).DuplicateRowCount);
    }

    [Fact]
    public async Task Literal_missing_value_labels_are_not_missing()
    {
        var result = await Analyze("A,B,C\nNA,null,N/A\nna,NULL,n/a\n");
        Assert.Equal(0, result.MissingCellCount);
        Assert.Equal(0.00m, result.MissingCellPercentage);
        Assert.All(result.MissingByColumn, column => Assert.Equal(0, column.MissingCellCount));
    }

    [Fact]
    public async Task Empty_and_whitespace_fields_are_missing_in_every_column()
    {
        var result = await Analyze("A,B,C\n,\" \",x\n");
        Assert.Equal(2, result.MissingCellCount);
        Assert.Equal(new long[] { 1, 1, 0 }, result.MissingByColumn.Select(column => column.MissingCellCount));
    }

    [Fact]
    public async Task All_empty_rows_count_as_missing_and_as_duplicates()
    {
        var result = await Analyze("A,B\n,\n,\n");
        Assert.Equal(4, result.MissingCellCount);
        Assert.Equal(100.00m, result.MissingCellPercentage);
        Assert.Equal(1, result.DuplicateRowCount);
    }

    [Fact]
    public async Task Percentage_is_rounded_using_total_cell_count()
    {
        var result = await Analyze("A,B,C\n1,2,3\n4,5,\n");
        Assert.Equal(6, result.TotalCellCount);
        Assert.Equal(1, result.MissingCellCount);
        Assert.Equal(16.67m, result.MissingCellPercentage);
    }

    [Fact]
    public async Task Header_is_not_included_in_duplicate_or_missing_counts()
    {
        var result = await Analyze("A,B\nA,B\n");
        Assert.Equal(1, result.RowCount);
        Assert.Equal(0, result.DuplicateRowCount);
        Assert.Equal(0, result.MissingCellCount);
    }

    [Fact]
    public async Task Repeated_analyses_do_not_share_accumulated_state()
    {
        var service = new QualityAnalysisService(new CsvService());
        using var first = new MemoryStream(Encoding.UTF8.GetBytes("A,B\n,\n,\n"));
        using var second = new MemoryStream(Encoding.UTF8.GetBytes("A,B\nx,y\n"));
        await service.AnalyzeAsync(new FormFile(first, 0, first.Length, "file", "a.csv"), CancellationToken.None);
        var result = await service.AnalyzeAsync(new FormFile(second, 0, second.Length, "file", "b.csv"), CancellationToken.None);
        Assert.Equal(1, result.RowCount);
        Assert.Equal(0, result.DuplicateRowCount);
        Assert.Equal(0, result.MissingCellCount);
    }

    [Fact]
    public async Task Endpoint_returns_200_without_resolving_dbcontext_or_exposing_cells()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form("Name,Score\nPRIVATE_CELL_VALUE,\nPRIVATE_CELL_VALUE,\n");
        using var response = await client.PostAsync("/api/quality/analyze", form);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        var result = (await response.Content.ReadFromJsonAsync<QualityAnalysisResponse>())!;
        Assert.Equal(2, result.RowCount);
        Assert.Equal(2, result.MissingCellCount);
        Assert.Equal(1, result.DuplicateRowCount);
        Assert.Contains("\"missingCellPercentage\":50.00", body);
        Assert.DoesNotContain("PRIVATE_CELL_VALUE", body);
        Assert.DoesNotContain("datasetId", body);
        Assert.Empty(factory.SavedDatasets);
        Assert.DoesNotContain(factory.LoggedMessages, message => message.Contains("PRIVATE_CELL_VALUE"));
    }

    [Theory]
    [InlineData("")]
    [InlineData("A,B\n")]
    [InlineData("A,a\n1,2\n")]
    [InlineData(",B\n1,2\n")]
    [InlineData("A,B\n1\n")]
    [InlineData("A;B\n1;2;3\n")]
    [InlineData("A,B;C\n1,2;3\n")]
    [InlineData("A,B\n\"unclosed,PRIVATE_CELL_VALUE")]
    public async Task Analysis_and_upload_return_identical_validation_errors(string csv)
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        using var analysisForm = Form(csv);
        using var uploadForm = Form(csv);
        using var analysis = await client.PostAsync("/api/quality/analyze", analysisForm);
        using var upload = await client.PostAsync("/api/datasets/upload", uploadForm);
        Assert.Equal(HttpStatusCode.BadRequest, analysis.StatusCode);
        Assert.Equal(upload.StatusCode, analysis.StatusCode);
        Assert.Equal(await upload.Content.ReadAsStringAsync(), await analysis.Content.ReadAsStringAsync());
        Assert.Empty(factory.SavedDatasets);
        Assert.DoesNotContain(factory.LoggedMessages, message => message.Contains("PRIVATE_CELL_VALUE"));
    }

    [Fact]
    public async Task Invalid_utf8_and_wrong_extensions_are_rejected()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var badEncoding = new MultipartFormDataContent();
        badEncoding.Add(new ByteArrayContent([65, 10, 0xFF]), "file", "a.csv");
        using var invalidUtf8 = await client.PostAsync("/api/quality/analyze", badEncoding);
        Assert.Equal(HttpStatusCode.BadRequest, invalidUtf8.StatusCode);
        using var badName = Form("A,B\n1,2\n", "a.exe");
        using var invalidName = await client.PostAsync("/api/quality/analyze", badName);
        Assert.Equal(HttpStatusCode.BadRequest, invalidName.StatusCode);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(131072)]
    public async Task Oversized_files_return_413_without_database_access(int extraBytes)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = Form(new string('x', (int)CsvService.MaxFileBytes + extraBytes));
        using var response = await client.PostAsync("/api/quality/analyze", form);
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
    }

    [Fact]
    public async Task Missing_file_returns_400()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = new MultipartFormDataContent();
        using var response = await client.PostAsync("/api/quality/analyze", form);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Swagger_exposes_analysis_file_upload()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var swagger = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var schema = swagger.RootElement.GetProperty("paths").GetProperty("/api/quality/analyze")
            .GetProperty("post").GetProperty("requestBody").GetProperty("content")
            .GetProperty("multipart/form-data").GetProperty("schema");
        if (schema.TryGetProperty("$ref", out var reference))
            schema = swagger.RootElement.GetProperty("components").GetProperty("schemas")
                .GetProperty(reference.GetString()!.Split('/').Last());
        Assert.Equal("binary", schema.GetProperty("properties").GetProperty("file").GetProperty("format").GetString());
    }

    private static async Task<QualityAnalysisResponse> Analyze(string csv)
    {
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(csv));
        return await new QualityAnalysisService(new CsvService()).AnalyzeAsync(
            new FormFile(stream, 0, stream.Length, "file", "quality.csv"), CancellationToken.None);
    }

    private static MultipartFormDataContent Form(string csv, string name = "quality.csv")
    {
        var form = new MultipartFormDataContent();
        form.Add(new ByteArrayContent(Encoding.UTF8.GetBytes(csv)), "file", name);
        return form;
    }
}
