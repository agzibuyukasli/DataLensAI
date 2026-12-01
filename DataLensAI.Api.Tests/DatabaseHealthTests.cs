using System.Data;
using System.Data.Common;
using System.Diagnostics.CodeAnalysis;
using System.Net;
using System.Text.Json;
using DataLensAI.Api.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Xunit;

namespace DataLensAI.Api.Tests;

public class DatabaseHealthTests
{
    [Theory]
    [InlineData("DataLensAI_E2E_Test")]
    [InlineData("Another_Test_DB")]
    [InlineData("Tenant_Test_02")]
    public async Task Success_reports_database_from_the_existing_connection_only(string database)
    {
        await using var factory = new HealthApiFactory(database);
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/api/health/database");
        var text = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(text);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("connected", json.RootElement.GetProperty("status").GetString());
        Assert.Equal(database, json.RootElement.GetProperty("database").GetString());
        Assert.Equal(2, json.RootElement.EnumerateObject().Count());
        Assert.DoesNotContain("DataLensAI_DB", text);
        AssertNoConnectionDetails(text);
        Assert.Equal(1, factory.Connection.CanConnectCalls);
        AssertNoSqlOperations(factory.Connection);
    }

    [Fact]
    public async Task Failed_connectivity_keeps_503_without_a_database_name_or_connection_details()
    {
        await using var factory = new HealthApiFactory("NotConnected") { CanConnect = false };
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/api/health/database");
        var text = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(text);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Equal("unavailable", json.RootElement.GetProperty("status").GetString());
        Assert.Single(json.RootElement.EnumerateObject());
        Assert.DoesNotContain("NotConnected", text);
        AssertNoConnectionDetails(text);
        Assert.Equal(1, factory.Connection.CanConnectCalls);
        AssertNoSqlOperations(factory.Connection);
    }

    [Fact]
    public async Task Connection_exception_keeps_503_without_exception_or_connection_details()
    {
        await using var factory = new HealthApiFactory("Unavailable") { ThrowOnConnect = true };
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/api/health/database");
        var text = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        using var json = JsonDocument.Parse(text);
        Assert.Equal("unavailable", json.RootElement.GetProperty("status").GetString());
        Assert.Single(json.RootElement.EnumerateObject());
        Assert.DoesNotContain("PRIVATE_CONNECTION_ERROR", text);
        AssertNoConnectionDetails(text);
        AssertNoSqlOperations(factory.Connection);
    }

    [Theory]
    [InlineData("Production")]
    [InlineData("Staging")]
    public async Task Non_development_environment_hides_database_and_does_not_check_connectivity(string environment)
    {
        await using var factory = new HealthApiFactory("PRIVATE_DATABASE", environment);
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/api/health/database");
        var text = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.DoesNotContain("PRIVATE_DATABASE", text);
        AssertNoConnectionDetails(text);
        Assert.Equal(0, factory.Connection.CanConnectCalls);
        AssertNoSqlOperations(factory.Connection);
    }

    private static void AssertNoConnectionDetails(string response)
    {
        foreach (var secret in new[] { "PRIVATE_USER", "PRIVATE_PASSWORD", "PRIVATE_SERVER", "PRIVATE_CONFIGURED_DB", "Server=", "Password=", "ConnectionString" })
            Assert.DoesNotContain(secret, response);
    }

    private static void AssertNoSqlOperations(StubConnection connection)
    {
        Assert.Equal(0, connection.OpenCalls);
        Assert.Equal(0, connection.CommandCalls);
        Assert.Equal(ConnectionState.Closed, connection.State);
        Assert.False(connection.WasDisposed);
    }

    private sealed class HealthApiFactory(string database, string environment = "Development") : WebApplicationFactory<Program>
    {
        public StubConnection Connection { get; } = new(database);
        public bool CanConnect { set => Connection.CanConnect = value; }
        public bool ThrowOnConnect { set => Connection.ThrowOnConnect = value; }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment(environment);
            builder.ConfigureLogging(logging => logging.ClearProviders());
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<AppDbContext>();
                services.AddScoped(_ => new AppDbContext(new DbContextOptionsBuilder<AppDbContext>()
                    .UseSqlServer(Connection, contextOwnsConnection: false)
                    .ReplaceService<IDatabaseCreator, StubDatabaseCreator>()
                    .Options));
            });
        }
    }

    // Replace EF connectivity, not the HTTP response. The SQL provider never opens
    // a connection; any accidental command/open would immediately fail this suite.
    public sealed class StubDatabaseCreator(IRelationalConnection connection) : IDatabaseCreator
    {
        public bool CanConnect()
        {
            var stub = (StubConnection)connection.DbConnection;
            stub.CanConnectCalls++;
            if (stub.ThrowOnConnect) throw new InvalidOperationException("PRIVATE_CONNECTION_ERROR");
            return stub.CanConnect;
        }

        public Task<bool> CanConnectAsync(CancellationToken cancellationToken = default)
        {
            cancellationToken.ThrowIfCancellationRequested();
            return Task.FromResult(CanConnect());
        }

        public bool EnsureCreated() => throw new NotSupportedException();
        public Task<bool> EnsureCreatedAsync(CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public bool EnsureDeleted() => throw new NotSupportedException();
        public Task<bool> EnsureDeletedAsync(CancellationToken cancellationToken = default) => throw new NotSupportedException();
    }

    private sealed class StubConnection(string database) : DbConnection
    {
        public bool CanConnect { get; set; } = true;
        public bool ThrowOnConnect { get; set; }
        public int CanConnectCalls { get; set; }
        public int OpenCalls { get; private set; }
        public int CommandCalls { get; private set; }
        public bool WasDisposed { get; private set; }
        [AllowNull]
        public override string ConnectionString { get; set; } =
            "Server=unused;Database=PRIVATE_CONFIGURED_DB;User ID=PRIVATE_USER;Password=PRIVATE_PASSWORD;";
        public override string Database => database;
        public override string DataSource => "PRIVATE_SERVER";
        public override string ServerVersion => "0";
        public override ConnectionState State => ConnectionState.Closed;
        public override void Open() { OpenCalls++; throw new InvalidOperationException("Tests must never open SQL."); }
        public override Task OpenAsync(CancellationToken cancellationToken) { OpenCalls++; throw new InvalidOperationException("Tests must never open SQL."); }
        public override void Close() { }
        public override void ChangeDatabase(string databaseName) => throw new NotSupportedException();
        protected override DbTransaction BeginDbTransaction(IsolationLevel isolationLevel) => throw new NotSupportedException();
        protected override DbCommand CreateDbCommand() { CommandCalls++; throw new InvalidOperationException("Tests must never execute SQL."); }
        protected override void Dispose(bool disposing) { WasDisposed = true; base.Dispose(disposing); }
    }
}
