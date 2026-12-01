import { useContext, useEffect, useRef, useState } from 'react';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { FileUpload, type FileUploadHandlerEvent } from 'primereact/fileupload';
import { InputText } from 'primereact/inputtext';
import { Message } from 'primereact/message';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import type { ChartData, ChartOptions } from 'chart.js';
import { LayoutContext } from '@/layout/context/layoutcontext';
import { detectAnomalies } from '@/api/anomalies';
import type { AnomalyDetectionResponse, AnomalyRecord } from '@/api/anomaly-response';
import { MAX_CSV_BYTES, validateCsvFile } from '@/features/datasets/upload-validation';
import { formatStatistic } from '@/features/statistics/statistics-view';
import { anomalyErrorMessage, buildAnomalySeries, validateColumnName, type AnomalyPoint } from '@/features/anomalies/anomaly-view';

const ruleLabels = { 'modified-z-score': 'Modified Z-skoru', 'constant-values': 'Sabit değerler', 'zero-mad-median-deviation': 'Medyandan farklı değerler' };
const scoreValue = (value: number | null) => <span title={value === null ? 'null' : String(value)}>{value === null ? 'Tanımsız (null)' : formatStatistic(value)}</span>;

export default function UnivariateAnomalyPage() {
    const { layoutConfig } = useContext(LayoutContext);
    const active = useRef(true), revision = useRef(0), submitting = useRef(false);
    const controller = useRef<AbortController | null>(null);
    const [columnName, setColumnName] = useState('');
    const [columnError, setColumnError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<AnomalyDetectionResponse | null>(null);
    const [chartData, setChartData] = useState<ChartData<'scatter', AnomalyPoint[]>>({ datasets: [] });
    const [chartOptions, setChartOptions] = useState<ChartOptions<'scatter'>>({});
    const [chartScale, setChartScale] = useState(1);

    useEffect(() => {
        active.current = true;
        return () => { active.current = false; revision.current++; controller.current?.abort(); };
    }, []);
    useEffect(() => {
        if (!result) return;
        const style = getComputedStyle(document.documentElement);
        const text = style.getPropertyValue('--text-color').trim();
        const grid = style.getPropertyValue('--surface-border').trim();
        const series = buildAnomalySeries(result.records);
        setChartScale(series.scale);
        setChartData({ datasets: [
            { label: 'Normal', data: series.normal, backgroundColor: style.getPropertyValue('--primary-color').trim(), pointStyle: 'circle', pointRadius: 4 },
            { label: 'Anomali adayı', data: series.anomalies, backgroundColor: style.getPropertyValue('--orange-500').trim(), pointStyle: 'triangle', pointRadius: 7 }
        ] });
        setChartOptions({ responsive: true, maintainAspectRatio: false,
            plugins: { legend: { labels: { color: text } }, tooltip: { callbacks: { label(context) {
                const point = context.raw as AnomalyPoint;
                return `${context.dataset.label} · CSV kaydı ${point.x}: ${formatStatistic(point.originalValue)}`;
            } } } },
            scales: {
                x: { type: 'linear', title: { display: true, text: 'CSV kayıt numarası', color: text }, ticks: { color: text, precision: 0 }, grid: { color: grid } },
                y: { title: { display: true, text: series.scale === 1 ? 'Değer' : `Değer / ${formatStatistic(series.scale)}`, color: text }, ticks: { color: text }, grid: { color: grid } }
            } });
    }, [result, layoutConfig]);

    function clearResult() {
        revision.current++; controller.current?.abort(); submitting.current = false;
        setLoading(false); setError(null); setResult(null);
    }
    function clearFile() { clearResult(); setColumnName(''); setColumnError(null); }

    async function analyze(event: FileUploadHandlerEvent) {
        if (submitting.current) return;
        if (event.files.length !== 1) { setError('Lütfen tek bir CSV dosyası seçin.'); return; }
        const validation = validateCsvFile(event.files[0]);
        if (validation) { setError(validation); return; }
        const invalidColumn = validateColumnName(columnName); setColumnError(invalidColumn);
        if (invalidColumn) return;
        const current = ++revision.current, request = new AbortController(); controller.current = request;
        submitting.current = true; setLoading(true); setError(null); setResult(null);
        try {
            const response = await detectAnomalies(event.files[0], columnName, request.signal);
            if (active.current && current === revision.current) setResult(response);
        } catch (failure) {
            if (active.current && current === revision.current) setError(anomalyErrorMessage(failure));
        } finally {
            if (active.current && current === revision.current) { submitting.current = false; setLoading(false); }
        }
    }

    return <div className="grid" data-testid="anomaly-analysis-page">
        <div className="col-12"><Card title="Tek Değişkenli Anomali" subTitle="Analizler">
            <p className="text-600">UTF-8 CSV dosyanızı seçin. En fazla 5 MB; ilk satır sütun başlıkları olmalıdır. Dosyanız kalıcı olarak saklanmaz.</p>
            <div className="field flex flex-column gap-2 mb-4">
                <label htmlFor="anomaly-column">Analiz edilecek sayısal sütun</label>
                <InputText id="anomaly-column" value={columnName} className={columnError ? 'p-invalid w-full md:w-25rem' : 'w-full md:w-25rem'}
                    aria-invalid={!!columnError} aria-describedby="anomaly-column-help anomaly-column-error"
                    onChange={event => { clearResult(); setColumnName(event.target.value); setColumnError(null); }}
                    onBlur={() => setColumnError(validateColumnName(columnName))} />
                <small id="anomaly-column-help">CSV başlığındaki sütun adını girin. Sütunun varlığı ve sayısal uygunluğu analiz sırasında doğrulanır.</small>
                {columnError && <small id="anomaly-column-error" className="p-error" role="alert">{columnError}</small>}
            </div>
            {error && <div role="alert" className="mb-3"><Message severity="error" text={error} /></div>}
            {result && <div role="status" className="mb-3"><Message severity="success" text="Tek değişkenli anomali analizi tamamlandı." /></div>}
            <FileUpload name="file" accept=".csv" multiple={false} maxFileSize={MAX_CSV_BYTES} disabled={loading}
                customUpload uploadHandler={event => void analyze(event)} chooseLabel="CSV seç" uploadLabel="Analiz Et" cancelLabel="Seçimi temizle"
                invalidFileSizeMessageSummary="{0}: Dosya çok büyük." invalidFileSizeMessageDetail="En fazla 5 MB büyüklüğünde bir CSV seçin."
                onBeforeSelect={() => { clearFile(); return true; }}
                onSelect={event => {
                    if (event.files.length > 1) setError('Lütfen tek bir CSV dosyası seçin.');
                    else if (event.files[0]) setError(validateCsvFile(event.files[0]));
                }} onValidationFail={file => setError(validateCsvFile(file) ?? 'Geçerli bir CSV dosyası seçin.')}
                onRemove={clearFile} onClear={clearFile}
                itemTemplate={(_file, options) => <><div className="flex-1">{options.fileNameElement}{options.sizeElement}</div>{options.removeElement}</>}
                emptyTemplate={<p className="m-0">CSV dosyasını buraya sürükleyin veya “CSV seç” düğmesini kullanın.</p>} />
            {loading && <div role="status" aria-live="polite" aria-busy="true" className="mt-3"><p>Dosya gönderiliyor ve anomali adayları analiz ediliyor…</p><ProgressBar mode="indeterminate" /></div>}
            <p className="text-600">Medyan + MAD istatistiksel bir yöntemdir; makine öğrenmesi değildir. Skor olasılık değildir. İşaretlenen kayıtlar kesin hata değil, incelenmesi gereken anomali adaylarıdır.</p>
        </Card></div>
        {result && <div className="col-12" data-testid="anomaly-analysis-result"><div className="grid">
            {result.warning && <div className="col-12" data-testid="anomaly-warning"><Message severity="warn" text={result.warning} /></div>}
            {[
                ['analyzedRecordCount', 'Analiz edilen kayıt sayısı', result.analyzedRecordCount],
                ['anomalyCount', 'Anomali adayı sayısı', result.anomalyCount],
                ['missingValueCount', 'Eksik değer sayısı', result.missingValueCount],
                ['median', 'Medyan', result.median], ['mad', 'MAD', result.mad], ['threshold', 'Karar eşiği', result.threshold]
            ].map(([key, label, value]) => <div key={key} className="col-12 md:col-6 xl:col-4">
                <Card title={String(label)}><span className="text-2xl font-semibold" data-testid={`anomaly-${key}`}>{scoreValue(value as number | null)}</span></Card>
            </div>)}
            <div className="col-12"><p className="text-600">Sütun: {result.columnName} · Karar kuralı: {ruleLabels[result.decisionRule]} · Gerekli en az geçerli kayıt: {result.minimumRequiredRecords}.</p>
                <p className="text-600">Boş hücreler analizden çıkarılır. Başlık, CSV kaydı 1’dir; çok satırlı alanlarda kayıt numarası fiziksel satır numarasından farklı olabilir.</p>
            </div>
            <div className="col-12"><Card title="Kayıt değerleri">
                <Chart type="scatter" data={chartData} options={chartOptions} className="h-25rem" aria-label="Normal ve anomali adayı kayıtlar; değerlerin tamamı aşağıdaki tabloda listelenmiştir." />
                {chartScale !== 1 && <p className="text-600">Çok büyük/küçük değerleri güvenle çizmek için yalnızca grafik ekseni {formatStatistic(chartScale)} değerine bölünmüştür. Tablo ve araç ipuçları orijinal değerleri gösterir.</p>}
            </Card></div>
            <div className="col-12"><Card title="Analiz edilen kayıtlar"><div data-testid="anomaly-records-table">
                <DataTable value={result.records} dataKey="rowNumber" paginator rows={25} rowsPerPageOptions={[10, 25, 50]} tableStyle={{ minWidth: '40rem' }}>
                    <Column field="rowNumber" header="CSV kayıt numarası" />
                    <Column field="value" header="Değer" body={(record: AnomalyRecord) => scoreValue(record.value)} />
                    <Column field="isAnomaly" header="Durum" body={(record: AnomalyRecord) => <Tag severity={record.isAnomaly ? 'warning' : 'success'} value={record.isAnomaly ? 'Anomali adayı' : 'Normal'} />} />
                    <Column field="score" header="Skor (olasılık değildir)" body={(record: AnomalyRecord) => scoreValue(record.score)} />
                </DataTable>
            </div></Card></div>
        </div></div>}
    </div>;
}
