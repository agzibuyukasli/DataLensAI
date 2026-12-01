using System.Net;
using Microsoft.AspNetCore.Hosting;
using Xunit;

namespace DataLensAI.Api.Tests;

public class DevelopmentCorsTests
{
    [Fact]
    public async Task Development_allows_only_configured_frontend_origin_without_credentials()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/health");
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Theory]
    [InlineData("https://untrusted.example")]
    [InlineData("http://localhost:5174")]
    [InlineData("http://127.0.0.1:5173")]
    public async Task Other_origins_receive_no_cors_permission(string origin)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/health");
        request.Headers.Add("Origin", origin);
        using var response = await client.SendAsync(request);
        Assert.False(response.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task Development_get_preflight_is_supported()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Options, "/api/health");
        request.Headers.Add("Origin", "http://localhost:5173");
        request.Headers.Add("Access-Control-Request-Method", "GET");
        request.Headers.Add("Access-Control-Request-Headers", "accept");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Contains("GET", string.Join(',', response.Headers.GetValues("Access-Control-Allow-Methods")));
    }

    [Fact]
    public async Task Delete_is_not_in_the_development_cors_method_allowlist()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Options, "/api/health");
        request.Headers.Add("Origin", "http://localhost:5173");
        request.Headers.Add("Access-Control-Request-Method", "DELETE");
        using var response = await client.SendAsync(request);
        var methods = response.Headers.TryGetValues("Access-Control-Allow-Methods", out var values)
            ? string.Join(',', values) : string.Empty;
        Assert.DoesNotContain("DELETE", methods);
    }

    [Theory]
    [InlineData("/api/datasets/upload")]
    [InlineData("/api/quality/analyze")]
    [InlineData("/api/statistics/analyze")]
    [InlineData("/api/anomalies/detect")]
    [InlineData("/api/anomalies/multivariate")]
    public async Task Development_allows_csv_post_and_content_type_preflight_without_credentials(string endpoint)
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Options, endpoint);
        request.Headers.Add("Origin", "http://localhost:5173");
        request.Headers.Add("Access-Control-Request-Method", "POST");
        request.Headers.Add("Access-Control-Request-Headers", "content-type,accept");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.Contains("POST", string.Join(',', response.Headers.GetValues("Access-Control-Allow-Methods")));
        Assert.Contains("content-type", string.Join(',', response.Headers.GetValues("Access-Control-Allow-Headers")).ToLowerInvariant());
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Upload_post_returns_created_and_exact_cors_origin_using_fake_persistence()
    {
        await using var factory = new UploadApiFactory();
        using var client = factory.CreateClient();
        using var form = new MultipartFormDataContent();
        form.Add(new StringContent("Ad,Yas\nAyse,25\nAli,30\n"), "file", "cors-test.csv");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/datasets/upload") { Content = form };
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        var dataset = Assert.Single(factory.SavedDatasets);
        Assert.Equal(2, dataset.RowCount);
        Assert.Equal(2, dataset.ColumnCount);
    }

    [Fact]
    public async Task Quality_post_allows_frontend_origin_and_never_resolves_database()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = new MultipartFormDataContent();
        form.Add(new StringContent("Name,Score\nx,\nx,\ny,10\n"), "file", "quality-cors.csv");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/quality/analyze") { Content = form };
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Statistics_post_allows_frontend_origin_without_database_resolution()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = new MultipartFormDataContent();
        form.Add(new StringContent("Score,Note,Empty\n10,x,\n20,y,\n"), "file", "statistics-cors.csv");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/statistics/analyze") { Content = form };
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Univariate_post_supports_column_form_field_and_never_resolves_database()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = new MultipartFormDataContent();
        form.Add(new StringContent("Score\n" + string.Join('\n', Enumerable.Range(1, 10))), "file", "mad-cors.csv");
        form.Add(new StringContent("Score"), "columnName");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/anomalies/detect") { Content = form };
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Multivariate_post_accepts_repeated_columns_without_database_resolution()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        using var client = factory.CreateClient();
        using var form = new MultipartFormDataContent();
        form.Add(new StringContent("X,Y\n" + string.Join('\n', Enumerable.Range(1, 60).Select(i => $"{i},{2 * i + i % 3}"))), "file", "pca-cors.csv");
        form.Add(new StringContent("X"), "columnNames"); form.Add(new StringContent("Y"), "columnNames");
        form.Add(new StringContent("0.5"), "threshold");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/anomalies/multivariate") { Content = form };
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.True(response.IsSuccessStatusCode, await response.Content.ReadAsStringAsync());
        using var payload = System.Text.Json.JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal(0.5, payload.RootElement.GetProperty("threshold").GetDouble());
        Assert.Equal("http://localhost:5173", Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
        Assert.False(response.Headers.Contains("Access-Control-Allow-Credentials"));
        Assert.Empty(factory.SavedDatasets);
    }

    [Fact]
    public async Task Production_does_not_enable_the_development_cors_policy()
    {
        await using var factory = new UploadApiFactory { RejectDbContextResolution = true };
        await using var production = factory.WithWebHostBuilder(builder => builder.UseEnvironment("Production"));
        using var client = production.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/health");
        request.Headers.Add("Origin", "http://localhost:5173");
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.False(response.Headers.Contains("Access-Control-Allow-Origin"));
    }
}
