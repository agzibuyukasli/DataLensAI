using System.Globalization;
using DataLensAI.Api.DTOs;
using Microsoft.ML;
using Microsoft.ML.Data;
using Microsoft.ML.Trainers;

namespace DataLensAI.Api.Services;

public class MultivariateAnomalyService(CsvService csvService)
{
    public const int Seed = 42;

    public async Task<MultivariateAnomalyResponse> DetectAsync(IFormFile file,
        IReadOnlyList<string> columnNames, double threshold, CancellationToken cancellationToken)
    {
        if (!double.IsFinite(threshold) || threshold < 0 || threshold > 1)
            throw new CsvValidationException("Eşik sonlu bir sayı olmalı ve 0 ile 1 arasında bulunmalıdır.");
        if (columnNames.Count < 2 || columnNames.Any(string.IsNullOrWhiteSpace) ||
            columnNames.Select(name => name.Trim()).Distinct(StringComparer.OrdinalIgnoreCase).Count() != columnNames.Count)
            throw new CsvValidationException("En az iki farklı, boş olmayan sütun adı seçin.");

        var indices = new int[columnNames.Count];
        var selectedNames = new string[columnNames.Count];
        var completeRows = new List<CompleteRow>();
        var rowNumber = 1;
        var excludedCount = 0;
        var metadata = await csvService.ReadValidatedAsync(file,
            headers =>
            {
                for (var column = 0; column < columnNames.Count; column++)
                {
                    indices[column] = -1;
                    for (var index = 0; index < headers.Count; index++)
                    {
                        if (!string.Equals(headers[index].Trim(), columnNames[column].Trim(), StringComparison.OrdinalIgnoreCase))
                            continue;
                        indices[column] = index;
                        selectedNames[column] = headers[index];
                        break;
                    }
                    if (indices[column] < 0)
                        throw new CsvValidationException("Seçilen sütunlardan biri CSV başlıklarında bulunamadı.");
                }
            },
            record =>
            {
                rowNumber++;
                var values = new double[indices.Length];
                var missing = false;
                for (var column = 0; column < indices.Length; column++)
                {
                    var text = record[indices[column]];
                    if (string.IsNullOrWhiteSpace(text))
                    {
                        missing = true;
                        continue;
                    }
                    if (!double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out values[column])
                        || !double.IsFinite(values[column]))
                        throw new CsvValidationException($"Seçilen sütunlarda {rowNumber}. CSV kaydı geçerli sonlu sayı içermiyor. Ondalık ayırıcı olarak nokta kullanın.");
                }
                if (missing) excludedCount++;
                else completeRows.Add(new CompleteRow(rowNumber, values));
            }, cancellationToken);

        if (completeRows.Count == 0)
            throw new CsvValidationException("Seçilen sütunların tamamı dolu olan kayıt bulunamadı; eksik değerler otomatik doldurulmaz.");

        var excludedColumns = new List<ExcludedPcaColumn>();
        var usedIndices = new List<int>();
        for (var column = 0; column < indices.Length; column++)
        {
            var first = completeRows[0].Values[column];
            if (completeRows.All(row => row.Values[column] == first))
                excludedColumns.Add(new ExcludedPcaColumn(selectedNames[column],
                    "Eksiksiz kayıtlarda bütün değerler aynı; sabit sütun eğitimden çıkarıldı."));
            else usedIndices.Add(column);
        }
        if (usedIndices.Count < 2)
            throw new CsvValidationException("Sabit sütunlar çıkarılınca en az iki değişken sayısal sütun kalmalıdır.");

        var minimumRequired = Math.Max(50, checked(10 * usedIndices.Count));
        if (completeRows.Count < minimumRequired)
            throw new CsvValidationException($"Bu analiz için en az {minimumRequired} eksiksiz kayıt gerekir; dosyada {completeRows.Count} kayıt var. Bu sınır projenin veri yeterliliği politikasıdır.");

        // Fit column standardization on exactly the same complete rows used for training.
        // Center and scale in double before casting, avoiding overflow of raw float features.
        var inputs = completeRows.Select(row => new PcaInput
        {
            RowNumber = row.RowNumber,
            Features = new float[usedIndices.Count]
        }).ToArray();
        for (var feature = 0; feature < usedIndices.Count; feature++)
        {
            cancellationToken.ThrowIfCancellationRequested();
            Standardize(completeRows, usedIndices[feature], inputs, feature);
        }

        const int rank = 1; // Captures the dominant linear relationship; always less than p >= 2.
        var ml = new MLContext(seed: Seed);
        var schema = SchemaDefinition.Create(typeof(PcaInput));
        schema[nameof(PcaInput.Features)].ColumnType = new VectorDataViewType(NumberDataViewType.Single, usedIndices.Count);
        var data = ml.Data.LoadFromEnumerable(inputs, schemaDefinition: schema);
        PcaPrediction[] predictions;
        try
        {
            cancellationToken.ThrowIfCancellationRequested();
            var trainer = ml.AnomalyDetection.Trainers.RandomizedPca(new RandomizedPcaTrainer.Options
            {
                FeatureColumnName = nameof(PcaInput.Features),
                Rank = rank,
                Oversampling = 0,
                EnsureZeroMean = true,
                Seed = Seed
            });
            var model = trainer.Fit(data);
            cancellationToken.ThrowIfCancellationRequested();
            predictions = ml.Data.CreateEnumerable<PcaPrediction>(model.Transform(data), reuseRowObject: false).ToArray();
        }
        catch (Exception exception) when (exception is InvalidOperationException or ArgumentException or ArithmeticException)
        {
            // Do not forward or log ML exceptions, which can carry input/schema details.
            throw new CsvValidationException("PCA modeli bu veriyle sayısal olarak güvenilir biçimde kurulamadı. Seçilen sütunların değişkenliğini ve bağımlılığını kontrol edin.");
        }

        var records = new List<MultivariateAnomalyRecord>(predictions.Length);
        foreach (var prediction in predictions)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var validScore = float.IsFinite(prediction.Score) && prediction.Score >= 0;
            records.Add(new MultivariateAnomalyRecord(prediction.RowNumber,
                validScore ? prediction.Score > threshold : null,
                validScore ? prediction.Score : null,
                validScore ? null : "ML.NET sonlu ve geçerli skor üretemedi; kayıt değerlendirilmedi."));
        }
        var unscored = records.Count(record => record.Score is null);
        if (unscored == records.Count)
            throw new CsvValidationException("ML.NET hiçbir kayıt için sonlu skor üretemedi; bu veriyle güvenilir değerlendirme yapılamıyor.");

        var warnings = new List<string>
        {
            "Model aynı CSV üzerinde eğitilip değerlendirildi; sonuç keşifsel analizdir, bağımsız doğrulama değildir.",
            "Skor anomali olasılığı değildir. Eşik kullanıcı tarafından değiştirilebilir; varsayılan 0,5 evrensel olarak doğrulanmış eşik değildir.",
            "Rank 1 yalnızca baskın doğrusal ilişkiyi temsil eder; doğrusal olmayan veya birden çok normal gruplu veride sonuçlar yanıltıcı olabilir."
        };
        if (unscored > 0)
            warnings.Add("Bazı kayıtların skoru geçersiz; bu kayıtlarda score ve isAnomaly null döner. Bunlar normal kabul edilmedi.");

        return new MultivariateAnomalyResponse("ML.NET Randomized PCA", "5.0.1", "exploratory-in-sample",
            usedIndices.Select(index => selectedNames[index]).ToArray(), excludedColumns, rank, Seed,
            metadata.RowCount, completeRows.Count, excludedCount, unscored, minimumRequired,
            records.Count(record => record.IsAnomaly == true), threshold, warnings, records);
    }

    private static void Standardize(IReadOnlyList<CompleteRow> rows, int column, PcaInput[] inputs, int feature)
    {
        var minimum = rows.Min(row => row.Values[column]);
        var maximum = rows.Max(row => row.Values[column]);
        var sumBounds = minimum + maximum;
        var origin = double.IsFinite(sumBounds) ? sumBounds / 2 : minimum / 2 + maximum / 2;
        var scale = Math.Max(Math.Abs(minimum - origin), Math.Abs(maximum - origin));
        double sum = 0, correction = 0;
        foreach (var row in rows) AddCompensated((row.Values[column] - origin) / scale, ref sum, ref correction);
        var mean = (sum + correction) / rows.Count;
        double squared = 0, squaredCorrection = 0;
        foreach (var row in rows)
        {
            var difference = (row.Values[column] - origin) / scale - mean;
            AddCompensated(difference * difference, ref squared, ref squaredCorrection);
        }
        var deviation = Math.Sqrt(Math.Max(0, (squared + squaredCorrection) / rows.Count));
        if (!double.IsFinite(deviation) || deviation == 0)
            throw new CsvValidationException("Bir sütun sayısal hassasiyet sınırları nedeniyle standartlaştırılamadı.");

        for (var row = 0; row < rows.Count; row++)
        {
            var normalized = (float)(((rows[row].Values[column] - origin) / scale - mean) / deviation);
            if (!float.IsFinite(normalized))
                throw new CsvValidationException("Standartlaştırılmış değer ML.NET sayısal gösterim sınırını aştı.");
            inputs[row].Features[feature] = normalized;
        }
        if (inputs.All(input => input.Features[feature] == inputs[0].Features[feature]))
            throw new CsvValidationException("Bir sütunun değişkenliği ML.NET hassasiyetinde kayboldu; analiz güvenilir değil.");
    }

    private static void AddCompensated(double value, ref double sum, ref double correction)
    {
        var next = sum + value;
        correction += Math.Abs(sum) >= Math.Abs(value) ? (sum - next) + value : (value - next) + sum;
        sum = next;
    }

    private sealed record CompleteRow(int RowNumber, double[] Values);

    private sealed class PcaInput
    {
        public int RowNumber { get; set; }
        public float[] Features { get; set; } = [];
    }

    private sealed class PcaPrediction
    {
        public int RowNumber { get; set; }
        public float Score { get; set; }
    }
}
