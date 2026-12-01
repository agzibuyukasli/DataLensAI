import { useContext, useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { InputNumber } from 'primereact/inputnumber';
import { Message } from 'primereact/message';
import { MultiSelect } from 'primereact/multiselect';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import type { ChartData, ChartOptions } from 'chart.js';
import { LayoutContext } from '@/layout/context/layoutcontext';
import { analyzeStatistics } from '@/api/statistics';
import { detectMultivariate } from '@/api/multivariate';
import type { MultivariateAnomalyRecord, MultivariateAnomalyResponse } from '@/api/multivariate-response';
import { MAX_CSV_BYTES, validateCsvFile } from '@/features/datasets/upload-validation';
import { formatStatistic } from '@/features/statistics/statistics-view';
import { buildPcaSeries, multivariateErrorMessage, numericColumnOptions, pcaRecordStatus, validatePcaSelection, validatePcaThreshold } from '@/features/multivariate/multivariate-view';

export default function MultivariateAnomalyPage() {
    const { layoutConfig } = useContext(LayoutContext);
    const active = useRef(true), fileRevision = useRef(0), analysisRevision = useRef(0), submitting = useRef(false);
    const inspectionController = useRef<AbortController | null>(null), analysisController = useRef<AbortController | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [reading, setReading] = useState(false), [analyzing, setAnalyzing] = useState(false);
    const [options, setOptions] = useState<{ value: string; label: string }[]>([]);
    const [columns, setColumns] = useState<string[]>([]), [threshold, setThreshold] = useState<number | null>(0.5);
    const [inspectionError, setInspectionError] = useState<string | null>(null), [error, setError] = useState<string | null>(null);
    const [selectionError, setSelectionError] = useState<string | null>(null), [thresholdError, setThresholdError] = useState<string | null>(null);
    const [result, setResult] = useState<MultivariateAnomalyResponse | null>(null);
    const [chartData, setChartData] = useState<ChartData<'scatter'>>({ datasets: [] });
    const [chartOptions, setChartOptions] = useState<ChartOptions<'scatter'>>({});
    useEffect(() => {
        active.current = true;
        return () => { active.current = false; fileRevision.current++; analysisRevision.current++; inspectionController.current?.abort(); analysisController.current?.abort(); };
    }, []);
    useEffect(() => {
        if (!result) return;
        const style = getComputedStyle(document.documentElement), series = buildPcaSeries(result.records);
        const text = style.getPropertyValue('--text-color').trim(), border = style.getPropertyValue('--surface-border').trim();
        setChartData({ datasets: [
            { label: 'Normal', data: series.normal, backgroundColor: style.getPropertyValue('--primary-color').trim(), pointRadius: 4, pointStyle: 'circle' },
            { label: 'Anomali adayı', data: series.anomalies, backgroundColor: style.getPropertyValue('--orange-500').trim(), pointRadius: 7, pointStyle: 'triangle' }
        ] });
        setChartOptions({ responsive: true, maintainAspectRatio: false, plugins: {
            legend: { labels: { color: text } }, tooltip: { callbacks: { label(context) {
                return `${context.dataset.label} · CSV kaydı ${context.parsed.x}: ${formatStatistic(context.parsed.y)}`;
            } } } }, scales: {
                x: { type: 'linear', ticks: { color: text, precision: 0 }, title: { display: true, text: 'CSV kayıt numarası', color: text }, grid: { color: border } },
                y: { beginAtZero: true, ticks: { color: text }, title: { display: true, text: 'ML.NET skoru (olasılık değildir)', color: text }, grid: { color: border } }
            } });
    }, [result, layoutConfig]);
    function clearAnalysis() {
        analysisRevision.current++; analysisController.current?.abort(); submitting.current = false;
        setAnalyzing(false); setError(null); setResult(null); setSelectionError(null); setThresholdError(null);
    }
    function clearFile() {
        fileRevision.current++; inspectionController.current?.abort(); clearAnalysis();
        setFile(null); setReading(false); setOptions([]); setColumns([]); setInspectionError(null);
    }
    async function inspect(event: FileUploadSelectEvent) {
        if (event.files.length !== 1) { if (event.files.length > 1) setInspectionError('Lütfen tek bir CSV dosyası seçin.'); return; }
        const selected = event.files[0], invalid = validateCsvFile(selected);
        if (invalid) { setInspectionError(invalid); return; }
        const current = ++fileRevision.current, request = new AbortController(); inspectionController.current = request;
        setFile(selected); setReading(true); setInspectionError(null);
        try {
            // Reuse the backend's CSV parser and numeric-type validation; do not parse CSV in JS.
            const metadata = await analyzeStatistics(selected, request.signal);
            if (active.current && current === fileRevision.current) setOptions(numericColumnOptions(metadata.columns));
        } catch (failure) {
            if (active.current && current === fileRevision.current) setInspectionError(multivariateErrorMessage(failure, true));
        } finally { if (active.current && current === fileRevision.current) setReading(false); }
    }
    async function analyze() {
        if (submitting.current || reading) return;
        if (!file || inspectionError) { setError('Önce geçerli bir CSV dosyası seçin ve sütunların okunmasını bekleyin.'); return; }
        const invalidSelection = validatePcaSelection(columns, options.map(o => o.value)), invalidThreshold = validatePcaThreshold(threshold);
        setSelectionError(invalidSelection); setThresholdError(invalidThreshold);
        if (invalidSelection || invalidThreshold || threshold === null) return;
        const current = ++analysisRevision.current, request = new AbortController(); analysisController.current = request;
        submitting.current = true; setAnalyzing(true); setError(null); setResult(null);
        try {
            const response = await detectMultivariate(file, columns, threshold, request.signal);
            if (active.current && current === analysisRevision.current) setResult(response);
        } catch (failure) {
            if (active.current && current === analysisRevision.current) setError(multivariateErrorMessage(failure));
        } finally { if (active.current && current === analysisRevision.current) { submitting.current = false; setAnalyzing(false); } }
    }
    return <div className="grid" data-testid="multivariate-analysis-page">
        <div className="col-12"><Card title="Çok Değişkenli Anomali" subTitle="Analizler">
            <p className="text-600">UTF-8 CSV dosyanızı seçin. En fazla 5 MB; ilk satır sütun başlıkları olmalıdır. Dosyanız kalıcı saklanmaz.</p>
            {inspectionError && <div role="alert" className="mb-3"><Message severity="error" text={inspectionError} /></div>}
            <FileUpload name="file" accept=".csv" multiple={false} maxFileSize={MAX_CSV_BYTES} customUpload disabled={analyzing}
                chooseLabel="CSV seç" cancelLabel="Seçimi temizle" onBeforeSelect={() => { clearFile(); return true; }}
                onSelect={event => void inspect(event)} onClear={clearFile} onRemove={clearFile}
                invalidFileSizeMessageSummary="{0}: Dosya çok büyük." invalidFileSizeMessageDetail="En fazla 5 MB büyüklüğünde bir CSV seçin."
                onValidationFail={selected => setInspectionError(validateCsvFile(selected) ?? 'Geçerli bir CSV seçin.')}
                headerTemplate={header => <div className={header.className}>{header.chooseButton}{header.cancelButton}</div>}
                itemTemplate={(_selected, item) => <><div className="flex-1">{item.fileNameElement}{item.sizeElement}</div>{item.removeElement}</>}
                emptyTemplate={<p className="m-0">CSV dosyasını buraya sürükleyin veya “CSV seç” düğmesini kullanın.</p>} />
            {reading && <div role="status" aria-live="polite" className="mt-3" data-testid="pca-reading"><p>CSV doğrulanıyor ve sayısal sütunlar okunuyor…</p><ProgressBar mode="indeterminate" /></div>}
            {file && !reading && !inspectionError && options.length < 2 && <div className="mt-3"><Message severity="warn" text="Bu dosyada en az iki sayısal sütun bulunamadı. Metin ve tamamen boş sütunlar seçime dahil edilmez." /></div>}
            <div className="grid mt-3">
                <div className="col-12 md:col-8 field">
                    <label htmlFor="pca-columns" className="block mb-2">Analiz edilecek sayısal sütunlar</label>
                    <MultiSelect inputId="pca-columns" value={columns} options={options} optionLabel="label" optionValue="value" filter
                        className={selectionError ? 'w-full p-invalid' : 'w-full'} placeholder="En az iki sütun seçin" maxSelectedLabels={3}
                        selectedItemsLabel="{0} sütun seçildi" disabled={reading || !file || !!inspectionError}
                        aria-describedby="pca-columns-help pca-columns-error" aria-invalid={!!selectionError}
                        onChange={event => { clearAnalysis(); setColumns(event.value as string[]); }} />
                    <small id="pca-columns-help">Yalnızca sayısal sütunlar listelenir. Sabit sütunlar analiz sırasında gerekçesiyle çıkarılır.</small>
                    {selectionError && <small role="alert" id="pca-columns-error" className="p-error block">{selectionError}</small>}
                </div>
                <div className="col-12 md:col-4 field">
                    <label htmlFor="pca-threshold" className="block mb-2">Karar eşiği (0–1)</label>
                    <InputNumber inputId="pca-threshold" value={threshold} locale="tr-TR" min={0} max={1} maxFractionDigits={10} useGrouping={false}
                        className={thresholdError ? 'w-full p-invalid' : 'w-full'} inputClassName="w-full" aria-invalid={!!thresholdError}
                        aria-describedby="pca-threshold-help pca-threshold-error"
                        onValueChange={event => { const next = event.value ?? null; if (next !== threshold) { clearAnalysis(); setThreshold(next); } }} />
                    <small id="pca-threshold-help">Başlangıç değeri 0,5 evrensel olarak doğrulanmış bir eşik değildir.</small>
                    {thresholdError && <small role="alert" id="pca-threshold-error" className="p-error block">{thresholdError}</small>}
                </div>
            </div>
            {error && <div role="alert" className="mb-3"><Message severity="error" text={error} /></div>}
            {result && <div role="status" className="mb-3"><Message severity="success" text="Çok değişkenli anomali analizi tamamlandı." /></div>}
            <Button label="Analiz Et" icon="pi pi-chart-scatter" onClick={() => void analyze()} disabled={reading || analyzing || !file || !!inspectionError} data-testid="pca-analyze" />
            {analyzing && <div role="status" aria-live="polite" aria-busy="true" className="mt-3"><p>ML.NET Randomized PCA modeli eğitiliyor ve kayıtlar skorlanıyor…</p><ProgressBar mode="indeterminate" /></div>}
            <p className="text-600">Gerçek ML.NET Randomized PCA kullanılır. Model aynı CSV üzerinde eğitilip değerlendirilir; sonuç keşifsel analizdir. Skor anomali olasılığı değildir. İşaretlenen kayıtlar kesin hata değil, incelenmesi gereken anomali adaylarıdır.</p>
        </Card></div>
        {result && <div className="col-12" data-testid="multivariate-analysis-result"><div className="grid">
            <div className="col-12" data-testid="pca-warnings">{result.warnings.map((warning, index) => <div key={index} className="mb-2"><Message severity="warn" text={warning} /></div>)}</div>
            {[
                ['rowCount', 'Toplam kayıt sayısı', result.rowCount], ['analyzedRecordCount', 'Analiz edilen kayıt sayısı', result.analyzedRecordCount],
                ['anomalyCount', 'Anomali adayı sayısı', result.anomalyCount], ['excludedRecordCount', 'Analiz dışı kayıt sayısı', result.excludedRecordCount],
                ['unscoredRecordCount', 'Skorlanamayan kayıt sayısı', result.unscoredRecordCount], ['threshold', 'Karar eşiği', result.threshold]
            ].map(([key, label, value]) => <div key={key} className="col-12 md:col-6 xl:col-4"><Card title={String(label)}>
                <span className="text-2xl font-semibold" data-testid={`pca-${key}`}>{formatStatistic(value as number)}</span>
            </Card></div>)}
            <div className="col-12"><Card title="Kullanılan sütunlar"><div className="flex flex-wrap gap-2" data-testid="pca-used-columns">{result.usedColumns.map(name => <Tag key={name} value={name} />)}</div>
                <p className="text-600">{result.method} · Microsoft.ML {result.packageVersion} · Rank: {result.rank} · Seed: {result.seed} · Gerekli en az eksiksiz kayıt: {result.minimumRequiredRecords}.</p>
                <p className="text-600">Veri yeterliliği için max(50, 10 × kullanılan sütun sayısı) proje politikası uygulanır. Eksik hücre içeren kayıtlar çıkarılır; otomatik değer doldurulmaz.</p>
            </Card></div>
            {result.excludedColumns.length > 0 && <div className="col-12"><Card title="Analiz dışı sütunlar"><div data-testid="pca-excluded-columns"><DataTable value={result.excludedColumns} dataKey="columnName" tableStyle={{ minWidth: '25rem' }}>
                <Column field="columnName" header="Sütun adı" /><Column field="reason" header="Gerekçe" />
            </DataTable></div></Card></div>}
            <div className="col-12"><Card title="Kayıtların anomali skorları"><Chart type="scatter" data={chartData} options={chartOptions} className="h-25rem" aria-label="Normal ve anomali adayı kayıtların ML.NET skorları; ayrıntılar aşağıdaki tabloda." />
                <p className="text-600">Skorlanamayan kayıtlar grafikte sıfır gibi çizilmez. Tabloda “Değerlendirilmedi” olarak gösterilir.</p>
            </Card></div>
            <div className="col-12"><Card title="Kayıt ayrıntıları"><div data-testid="pca-records-table"><DataTable value={result.records} dataKey="rowNumber" paginator rows={25} rowsPerPageOptions={[10, 25, 50]} tableStyle={{ minWidth: '45rem' }}>
                <Column field="rowNumber" header="CSV kayıt numarası" />
                <Column field="score" header="Skor (olasılık değildir)" body={(record: MultivariateAnomalyRecord) => <span title={record.score === null ? 'null' : String(record.score)}>{record.score === null ? 'Skorlanamadı (null)' : formatStatistic(record.score)}</span>} />
                <Column header="Durum" body={(record: MultivariateAnomalyRecord) => <Tag value={pcaRecordStatus(record)} severity={record.score === null ? 'info' : record.isAnomaly ? 'warning' : 'success'} />} />
                <Column field="reason" header="Açıklama" body={(record: MultivariateAnomalyRecord) => record.reason ?? '—'} />
            </DataTable></div><p className="text-600">Başlık CSV kaydı 1’dir. Eksik kayıtlar yeniden numaralandırılmaz; çok satırlı alanlarda kayıt numarası fiziksel satırdan farklı olabilir.</p></Card></div>
        </div></div>}
    </div>;
}
