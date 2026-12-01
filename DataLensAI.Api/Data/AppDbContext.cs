using DataLensAI.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DataLensAI.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Dataset> Datasets => Set<Dataset>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        var dataset = modelBuilder.Entity<Dataset>();

        dataset.ToTable("Datasets");
        dataset.HasKey(x => x.Id);
        dataset.Property(x => x.Id).UseIdentityColumn();
        dataset.Property(x => x.FileName).IsRequired().HasMaxLength(255);
        dataset.Property(x => x.RowCount).HasDefaultValue(0);
        dataset.Property(x => x.ColumnCount).HasDefaultValue(0);
        dataset.Property(x => x.UploadedAt)
            .IsRequired()
            .HasColumnType("datetime2")
            .HasDefaultValueSql("SYSUTCDATETIME()")
            .HasConversion(
                value => value.ToUniversalTime(),
                value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
        dataset.Property(x => x.Status)
            .IsRequired()
            .HasMaxLength(30)
            .HasDefaultValue("Uploaded");
    }
}
