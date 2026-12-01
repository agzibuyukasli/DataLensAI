using System.Collections.Concurrent;
using DataLensAI.Api.Data;
using DataLensAI.Api.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;

namespace DataLensAI.Api.Tests;

public class UploadApiFactory : WebApplicationFactory<Program>
{
    public ConcurrentQueue<Dataset> SavedDatasets { get; } = new();
    public bool FailSave { get; set; }
    public bool RejectDbContextResolution { get; set; }
    public ConcurrentQueue<string> LoggedMessages { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureLogging(logging => logging.ClearProviders().AddProvider(new TestLogProvider(LoggedMessages)));
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<AppDbContext>();
            services.AddScoped<AppDbContext>(_ =>
            {
                if (RejectDbContextResolution)
                    throw new InvalidOperationException("Analysis must not resolve DbContext.");
                return new RecordingDbContext(this);
            });
        });
    }

    private sealed class TestLogProvider(ConcurrentQueue<string> messages) : ILoggerProvider
    {
        public ILogger CreateLogger(string categoryName) => new TestLogger(messages);
        public void Dispose() { }

        private sealed class TestLogger(ConcurrentQueue<string> messages) : ILogger
        {
            public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
            public bool IsEnabled(LogLevel logLevel) => true;
            public void Log<TState>(LogLevel logLevel, EventId eventId, TState state,
                Exception? exception, Func<TState, Exception?, string> formatter) =>
                messages.Enqueue(formatter(state, exception) + exception?.ToString());
        }
    }

    // Keep EF change tracking, but never call the SQL provider to save data.
    // No database is created, contacted or populated by this test double.
    private sealed class RecordingDbContext(UploadApiFactory factory) : AppDbContext(
        new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlServer("Server=unused;Database=NeverConnect;Integrated Security=True;TrustServerCertificate=True;")
            .Options)
    {
        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (factory.FailSave)
                throw new DbUpdateException("PRIVATE_DATABASE_ERROR");
            var added = ChangeTracker.Entries<Dataset>()
                .Where(entry => entry.State == EntityState.Added).ToArray();
            foreach (var entry in added)
            {
                entry.Entity.Id = factory.SavedDatasets.Count + 1;
                factory.SavedDatasets.Enqueue(entry.Entity);
            }
            return Task.FromResult(added.Length);
        }
    }
}
