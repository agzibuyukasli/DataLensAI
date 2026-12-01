using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using DataLensAI.Api.DTOs;
using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Http;
using Xunit;

namespace DataLensAI.Api.Tests;

public class CsvUploadTests
{
    [Theory]
    [InlineData("Name,Age\r\nAyşe,25\r\nAli,30\r\n", 2, 2)]
    [InlineData("Name;Note\nAyşe;\"a,b\nc\"\nAli;\"x\"\"y\"\n", 2, 2)]
    [InlineData("\uFEFF\"Name\",Value\nAyşe,1\n", 1, 2)]
    [InlineData("\"A,B\";Value\n\"x,y\";1\n", 1, 2)]
    [InlineData("Name\nAyşe\nAli\n", 2, 1)]
    [InlineData("A;B;C\n1;;3\n", 1, 3)]
    public async Task Valid_csv_counts_records_and_columns(string text, int rows, int columns)
    {
        var metadata = await Validate(text);
        Assert.Equal(rows, metadata.RowCount);
        Assert.Equal(columns, metadata.ColumnCount);
    }

    [Theory]
    [InlineData("")]
    [InlineData(" \n")]
    [InlineData("A,B\n")]
    [InlineData(",B\n1,2\n")]
    [InlineData("A, \n1,2\n")]
    [InlineData("A,a\n1,2\n")]
    [InlineData("A, A \n1,2\n")]
    [InlineData("A,B\n1\n")]
    [InlineData("A;B\n1;2;3\n")]
    [InlineData("A,B\n\"unterminated,2")]
    [InlineData("A,B\n\"bad\"quote,2")]
    [InlineData("1,2\n3,4\n")]
    [InlineData("A,B;C\n1,2;3\n")]
    [InlineData("A\nPRIVATE_CONTENT\0\n")]
    [InlineData("Name\n\n")]
    public async Task Invalid_csv_is_rejected(string text)
    {
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Validate(text));
        Assert.Equal(400, error.StatusCode);
        Assert.DoesNotContain("PRIVATE_CONTENT", error.Message);
    }

    [Fact]
    public async Task Non_utf8_bytes_are_rejected()
    {
        foreach (var bytes in new[] { new byte[] { 65, 10, 0xFF }, Encoding.Unicode.GetPreamble()
                     .Concat(Encoding.Unicode.GetBytes("Name\nAli\n")).ToArray() })
        {
            using var stream = new MemoryStream(bytes);
            var file = new FormFile(stream, 0, bytes.Length, "file", "test.csv");
            var error = await Assert.ThrowsAsync<CsvValidationException>(() =>
                new CsvService().ValidateAsync(file, CancellationToken.None));
            Assert.Equal(400, error.StatusCode);
        }
    }

    [Theory]
    [InlineData("../../report.csv", "report.csv")]
    [InlineData("C:\\private\\report.CSV", "report.CSV")]
    public async Task Paths_are_removed_from_file_names(string name, string expected)
    {
        var metadata = await Validate("A,B\n1,2\n", name);
        Assert.Equal(expected, metadata.FileName);
    }

    [Theory]
    [InlineData("report.exe")]
    [InlineData("report.csv.exe")]
    [InlineData("bad:name.csv")]
    public async Task Invalid_file_names_are_rejected(string name) =>
        await Assert.ThrowsAsync<CsvValidationException>(() => Validate("A,B\n1,2\n", name));

    [Fact]
    public async Task Exact_size_limit_is_accepted_and_one_extra_byte_is_rejected()
    {
        var content = "Name\n" + new string('x', (int)CsvService.MaxFileBytes - 5);
        Assert.Equal(1, (await Validate(content)).RowCount);
        var error = await Assert.ThrowsAsync<CsvValidationException>(() => Validate(content + "x"));
        Assert.Equal(413, error.StatusCode);
    }

    [Fact]
    public async Task Upload_returns_201_and_saves_only_metadata_without_connecting_to_sql()
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        var before = DateTime.UtcNow;
        using var form = Form("Name;Value\nPRIVATE_CONTENT;42\n", "../../report.csv");
        using var response = await client.PostAsync("/api/datasets/upload", form);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var result = (await response.Content.ReadFromJsonAsync<DatasetResponse>())!;
        Assert.True(result.Id > 0);
        Assert.Equal("report.csv", result.FileName);
        Assert.Equal(1, result.RowCount);
        Assert.Equal(2, result.ColumnCount);
        Assert.Equal("Uploaded", result.Status);
        Assert.Equal(DateTimeKind.Utc, result.UploadedAt.Kind);
        Assert.InRange(result.UploadedAt, before, DateTime.UtcNow);
        var saved = Assert.Single(factory.SavedDatasets);
        Assert.Equal(result.Id, saved.Id);
        Assert.Equal(result.UploadedAt, saved.UploadedAt);
        Assert.DoesNotContain("PRIVATE_CONTENT", await response.Content.ReadAsStringAsync());
    }

    [Theory]
    [InlineData("A,B\n1\n", "test.csv", 400)]
    [InlineData("A,B\n1,2\n", "test.exe", 400)]
    [InlineData("", "test.csv", 400)]
    public async Task Invalid_upload_does_not_save(string text, string name, int expected)
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        using var form = Form(text, name);
        using var response = await client.PostAsync("/api/datasets/upload", form);
        Assert.Equal(expected, (int)response.StatusCode);
        Assert.Empty(factory.SavedDatasets);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(131072)]
    public async Task Oversized_upload_is_413_and_does_not_save(int extraBytes)
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        using var form = Form(new string('x', (int)CsvService.MaxFileBytes + extraBytes), "test.csv");
        using var response = await client.PostAsync("/api/datasets/upload", form);
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Missing_or_wrong_file_field_is_400()
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        foreach (var field in new[] { "", "wrong" })
        {
            using var form = new MultipartFormDataContent();
            if (field.Length > 0) form.Add(new StringContent("A,B\n1,2"), field, "test.csv");
            using var response = await client.PostAsync("/api/datasets/upload", form);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
        Assert.Empty(factory.SavedDatasets);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(131072)]
    public async Task Chunked_requests_use_real_kestrel_limits(int extraBytes)
    {
        await using var factory = new UploadApiFactory();
        factory.UseKestrel(0);
        using var client = factory.CreateClient();
        using var content = new ChunkedContent(Form(
            new string('x', (int)CsvService.MaxFileBytes + extraBytes), "test.csv"));
        // Kestrel can close an oversized chunked connection after returning 413 headers.
        // This test asserts the status, without buffering a body that may be aborted.
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/datasets/upload") { Content = content };
        using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Save_failure_is_safe_503()
    {
        await using var factory = new UploadApiFactory { FailSave = true };
        using var client = factory.CreateClient();
        using var form = Form("A,B\n1,2\n", "test.csv");
        using var response = await client.PostAsync("/api/datasets/upload", form);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.DoesNotContain("PRIVATE_DATABASE_ERROR", await response.Content.ReadAsStringAsync());
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Swagger_exposes_multipart_file_and_health_still_works()
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        using var swagger = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var content = swagger.RootElement.GetProperty("paths").GetProperty("/api/datasets/upload")
            .GetProperty("post").GetProperty("requestBody").GetProperty("content");
        var schema = content.GetProperty("multipart/form-data").GetProperty("schema");
        if (schema.TryGetProperty("$ref", out var reference))
            schema = swagger.RootElement.GetProperty("components").GetProperty("schemas")
                .GetProperty(reference.GetString()!.Split('/').Last());
        var fileSchema = schema.GetProperty("properties").GetProperty("file");
        Assert.Equal("string", fileSchema.GetProperty("type").GetString());
        Assert.Equal("binary", fileSchema.GetProperty("format").GetString());
        using var health = await client.GetAsync("/api/health");
        Assert.Equal(HttpStatusCode.OK, health.StatusCode);
    }

    private static MultipartFormDataContent Form(string text, string fileName)
    {
        var form = new MultipartFormDataContent();
        var file = new ByteArrayContent(Encoding.UTF8.GetBytes(text));
        file.Headers.ContentType = new MediaTypeHeaderValue("text/csv");
        form.Add(file, "file", fileName);
        return form;
    }

    private static async Task<CsvMetadata> Validate(string text, string name = "test.csv")
    {
        var bytes = Encoding.UTF8.GetBytes(text);
        using var stream = new MemoryStream(bytes);
        return await new CsvService().ValidateAsync(new FormFile(stream, 0, bytes.Length, "file", name),
            CancellationToken.None);
    }

    private sealed class ChunkedContent : HttpContent
    {
        private readonly HttpContent inner;

        public ChunkedContent(HttpContent inner)
        {
            this.inner = inner;
            Headers.ContentType = inner.Headers.ContentType;
        }

        protected override Task SerializeToStreamAsync(Stream stream, TransportContext? context) =>
            inner.CopyToAsync(stream);

        protected override bool TryComputeLength(out long length)
        {
            length = 0;
            return false;
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing) inner.Dispose();
            base.Dispose(disposing);
        }
    }
}
