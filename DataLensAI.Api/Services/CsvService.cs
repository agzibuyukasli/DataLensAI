using System.Globalization;
using System.Text;
using CsvHelper;
using CsvHelper.Configuration;

namespace DataLensAI.Api.Services;

public record CsvMetadata(string FileName, int RowCount, int ColumnCount);

public class CsvService
{
    public const long MaxFileBytes = 5 * 1024 * 1024;
    // Allow bounded multipart headers in addition to the actual file.
    public const long MaxRequestBytes = MaxFileBytes + 64 * 1024;

    public async Task<CsvMetadata> ValidateAsync(IFormFile file, CancellationToken cancellationToken)
    {
        var validated = await ValidateCoreAsync(file, cancellationToken);
        return validated.Metadata;
    }

    public async Task<CsvMetadata> ReadValidatedAsync(IFormFile file,
        Action<IReadOnlyList<string>> onHeaders, Action<IReadOnlyList<string>> onRecord,
        CancellationToken cancellationToken)
    {
        var validated = await ValidateCoreAsync(file, cancellationToken);
        // Reuse the very same parser and checks for the selected delimiter.
        // Rows are delivered one at a time; the CSV is not loaded into a second document model.
        var inspection = await InspectAsync(file, validated.Delimiter, cancellationToken, onHeaders, onRecord);
        if (inspection.Error is not null)
            throw new CsvValidationException(inspection.Error);
        return validated.Metadata;
    }

    private static async Task<(CsvMetadata Metadata, string Delimiter)> ValidateCoreAsync(
        IFormFile file, CancellationToken cancellationToken)
    {
        if (file.Length > MaxFileBytes)
            throw new CsvValidationException("Dosya boyutu en fazla 5 MB olabilir.", 413);
        if (file.Length == 0)
            throw new CsvValidationException("Boş dosya yüklenemez.");

        var fileName = Path.GetFileName(file.FileName.Replace('\\', '/'));
        if (string.IsNullOrWhiteSpace(fileName) || fileName.Length > 255 ||
            fileName.Any(character => char.IsControl(character) || "<>:\"/\\|?*".Contains(character)))
            throw new CsvValidationException("Dosya adı geçersiz veya 255 karakterden uzun.");
        if (!string.Equals(Path.GetExtension(fileName), ".csv", StringComparison.OrdinalIgnoreCase))
            throw new CsvValidationException("Yalnızca .csv uzantılı dosyalar kabul edilir.");

        var comma = await InspectAsync(file, ",", cancellationToken);
        var semicolon = await InspectAsync(file, ";", cancellationToken);
        var candidates = new[] { comma, semicolon };
        var multipleColumns = candidates.Where(candidate => candidate.Columns > 1).ToArray();
        var valid = multipleColumns.Where(candidate => candidate.Error is null).ToArray();

        if (valid.Length > 1)
            throw new CsvValidationException("CSV ayracı belirsiz. Virgül veya noktalı virgülden yalnızca birini sütun ayracı olarak kullanın.");
        if (valid.Length == 1)
            return (new CsvMetadata(fileName, valid[0].Rows, valid[0].Columns),
                ReferenceEquals(valid[0], comma) ? "," : ";");
        if (multipleColumns.Length > 0)
            throw new CsvValidationException(multipleColumns[0].Error!);

        // A one-column CSV must be consistent under both supported delimiters.
        var failed = candidates.FirstOrDefault(candidate => candidate.Error is not null);
        if (failed is not null)
            throw new CsvValidationException(failed.Error!);
        return (new CsvMetadata(fileName, comma.Rows, comma.Columns), ",");
    }

    private static async Task<Inspection> InspectAsync(
        IFormFile file, string delimiter, CancellationToken cancellationToken,
        Action<IReadOnlyList<string>>? onHeaders = null,
        Action<IReadOnlyList<string>>? onRecord = null)
    {
        var columns = 0;
        var rows = 0;
        try
        {
            await using var stream = file.OpenReadStream();
            using var reader = new StreamReader(stream, new UTF8Encoding(false, true),
                detectEncodingFromByteOrderMarks: false);
            // Consume only a UTF-8 BOM. Other encodings fail strict UTF-8 decoding.
            if (reader.Peek() == '\uFEFF') reader.Read();
            using var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
            {
                Delimiter = delimiter,
                HasHeaderRecord = true,
                IgnoreBlankLines = false,
                ExceptionMessagesContainRawData = false,
                MaxFieldSize = MaxFileBytes
            });

            cancellationToken.ThrowIfCancellationRequested();
            if (!await csv.ReadAsync())
                return new Inspection(0, 0, "CSV dosyasında bir başlık satırı bulunmalıdır.");
            csv.ReadHeader();
            var headers = csv.HeaderRecord!;
            columns = headers.Length;
            if (headers.Any(string.IsNullOrWhiteSpace))
                return new Inspection(columns, 0, "Sütun başlıkları boş olamaz.");
            if (headers.Select(header => header.Trim()).Distinct(StringComparer.OrdinalIgnoreCase).Count() != columns)
                return new Inspection(columns, 0, "Sütun başlıkları yinelenemez.");
            if (headers.Any(ContainsInvalidControl))
                return new Inspection(columns, 0, "CSV başlıklarında geçersiz karakterler var.");
            // Numeric-only first records are data, rather than usable column names.
            if (headers.All(header => decimal.TryParse(header, NumberStyles.Float,
                    CultureInfo.InvariantCulture, out _)))
                return new Inspection(columns, 0, "İlk satırda sayısal veriler yerine sütun başlıkları bulunmalıdır.");

            onHeaders?.Invoke(headers);

            while (await csv.ReadAsync())
            {
                cancellationToken.ThrowIfCancellationRequested();
                var record = csv.Parser.Record!;
                if (record.Length != columns)
                    return new Inspection(columns, rows, $"{rows + 2}. CSV kaydının sütun sayısı başlıklarla uyuşmuyor.");
                if (record.Length == 1 && string.IsNullOrWhiteSpace(record[0]))
                    return new Inspection(columns, rows, "CSV dosyasında boş veri satırı bulunamaz.");
                if (record.Any(ContainsInvalidControl))
                    return new Inspection(columns, rows, "Dosyada CSV metnine uygun olmayan karakterler var.");
                onRecord?.Invoke(record);
                rows++;
            }
            return rows == 0
                ? new Inspection(columns, 0, "CSV dosyasında başlıklardan sonra en az bir veri satırı bulunmalıdır.")
                : new Inspection(columns, rows, null);
        }
        catch (DecoderFallbackException)
        {
            return new Inspection(columns, rows, "Dosya geçerli UTF-8 metni olmalıdır.");
        }
        catch (CsvHelperException)
        {
            return new Inspection(columns, rows, "CSV biçimi geçersiz. Tırnakları ve sütun ayraçlarını kontrol edin.");
        }
    }

    private static bool ContainsInvalidControl(string value) =>
        value.Any(character => char.IsControl(character) && character is not '\r' and not '\n' and not '\t');

    private sealed record Inspection(int Columns, int Rows, string? Error);
}
