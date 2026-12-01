import { useContext, useEffect, useRef, useState } from 'react';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { FileUpload, type FileUploadHandlerEvent } from 'primereact/fileupload';
import { Message } from 'primereact/message';
import { ProgressBar } from 'primereact/progressbar';
import type { ChartData, ChartOptions } from 'chart.js';
import { LayoutContext } from '@/layout/context/layoutcontext';
import { analyzeQuality } from '@/api/quality';
import type { QualityAnalysisResponse } from '@/api/quality-response';
import { MAX_CSV_BYTES, validateCsvFile } from '@/features/datasets/upload-validation';
import { qualityErrorMessage } from '@/features/quality/quality-error';

export default function QualityAnalysisPage() {
    const { layoutConfig } = useContext(LayoutContext);
    const active = useRef(true);
    const revision = useRef(0);
    const submitting = useRef(false);
    const controller = useRef<AbortController | null>(null);
    const uploader = useRef<FileUpload>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<QualityAnalysisResponse | null>(null);
    const [chartData, setChartData] = useState<ChartData<'bar'>>({ datasets: [] });
    const [chartOptions, setChartOptions] = useState<ChartOptions<'bar'>>({});

    useEffect(() => {
        active.current = true;
        return () => { active.current = false; revision.current++; controller.current?.abort(); };
    }, []);

    useEffect(() => {
        if (!result) return;
        const style = getComputedStyle(document.documentElement);
        const text = style.getPropertyValue('--text-color').trim();
        const border = style.getPropertyValue('--surface-border').trim();
        const primary = style.getPropertyValue('--primary-color').trim();
        setChartData({ labels: result.missingByColumn.map(column => column.columnName),
            datasets: [{ label: 'Eksik hücre sayısı', data: result.missingByColumn.map(column => column.missingCellCount),
                backgroundColor: primary }] });
        setChartOptions({ responsive: true, maintainAspectRatio: false,
            plugins: { legend: { labels: { color: text } } },
            scales: { x: { ticks: { color: text, maxTicksLimit: 12 }, grid: { display: false } },
                y: { beginAtZero: true, ticks: { color: text, precision: 0 }, grid: { color: border } } } });
    }, [result, layoutConfig]);

    function clearResult() {
        revision.current++;
        controller.current?.abort();
        submitting.current = false;
        setLoading(false);
        setError(null);
        setResult(null);
    }

    async function analyze(event: FileUploadHandlerEvent) {
        if (submitting.current) return;
        if (event.files.length !== 1) { setError('Lütfen tek bir CSV dosyası seçin.'); return; }
        const validation = validateCsvFile(event.files[0]);
        if (validation) { setError(validation); return; }
        const current = ++revision.current;
        const request = new AbortController();
        controller.current = request;
        submitting.current = true;
        setLoading(true); setError(null); setResult(null);
        try {
            const response = await analyzeQuality(event.files[0], request.signal);
            if (active.current && current === revision.current) {
                // Remove FileUpload's pending item after analysis without firing onClear.
                uploader.current?.setFiles([]);
                setResult(response);
            }
        } catch (failure) {
            if (active.current && current === revision.current) setError(qualityErrorMessage(failure));
        } finally {
            if (active.current && current === revision.current) { submitting.current = false; setLoading(false); }
        }
    }

    const number = (value: number) => new Intl.NumberFormat('tr-TR').format(value);
    const percentage = (value: number) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

    return <div className="grid" data-testid="quality-analysis-page">
        <div className="col-12">
            <Card title="Veri Kalitesi" subTitle="Analizler">
                <p className="text-600">UTF-8 CSV dosyanızı seçin. En fazla 5 MB; ilk satır sütun başlıkları olmalıdır.</p>
                <p className="text-600">Dosyanız kalıcı olarak saklanmaz. Analiz için dosyayı yeniden seçmeniz gerekir.</p>
                {error && <div role="alert" className="mb-3"><Message severity="error" text={error} /></div>}
                {result && <div role="status" className="mb-3"><Message severity="success" text="Veri kalitesi analizi tamamlandı." /></div>}
                <FileUpload ref={uploader} name="file" accept=".csv" multiple={false} maxFileSize={MAX_CSV_BYTES}
                    customUpload uploadHandler={event => void analyze(event)} disabled={loading}
                    chooseLabel="CSV seç" uploadLabel="Analiz Et" cancelLabel="Seçimi temizle"
                    invalidFileSizeMessageSummary="{0}: Dosya çok büyük."
                    invalidFileSizeMessageDetail="En fazla 5 MB büyüklüğünde bir CSV seçin."
                    onBeforeSelect={() => { clearResult(); return true; }}
                    onSelect={event => {
                        if (event.files.length > 1) setError('Lütfen tek bir CSV dosyası seçin.');
                        else if (event.files[0]) setError(validateCsvFile(event.files[0]));
                    }}
                    onValidationFail={file => setError(validateCsvFile(file) ?? 'Geçerli bir CSV dosyası seçin.')}
                    onClear={clearResult} onRemove={clearResult}
                    emptyTemplate={<p className="m-0">CSV dosyasını buraya sürükleyin veya “CSV seç” düğmesini kullanın.</p>} />
                {loading && <div role="status" aria-live="polite" aria-busy="true" className="mt-3">
                    <p>Dosya gönderiliyor ve veri kalitesi analiz ediliyor…</p><ProgressBar mode="indeterminate" />
                </div>}
            </Card>
        </div>
        {result && <div className="col-12" data-testid="quality-analysis-result">
            <div className="grid">
                {[
                    ['rowCount', 'Toplam satır sayısı', result.rowCount],
                    ['columnCount', 'Sütun sayısı', result.columnCount],
                    ['totalCellCount', 'Toplam hücre sayısı', result.totalCellCount],
                    ['missingCellCount', 'Eksik hücre sayısı', result.missingCellCount],
                    ['duplicateRowCount', 'Tekrar eden satır sayısı', result.duplicateRowCount]
                ].map(([key, label, value]) => <div key={key} className="col-12 md:col-6 xl:col-4">
                    <Card title={String(label)}><span className="text-3xl font-semibold" data-testid={`quality-${key}`}>{number(Number(value))}</span>
                        {key === 'missingCellCount' && <p className="text-600" data-testid="quality-missingCellPercentage">Toplam hücrelerin %{percentage(result.missingCellPercentage)} kadarı eksik.</p>}
                    </Card>
                </div>)}
                <div className="col-12 lg:col-6">
                    <Card title="Sütunlara göre eksik hücreler">
                        <Chart type="bar" data={chartData} options={chartOptions} className="h-20rem" aria-label="Sütunlara göre eksik hücre sayıları; ayrıntılar yanındaki tabloda listelenmiştir." />
                    </Card>
                </div>
                <div className="col-12 lg:col-6">
                    <Card title="Sütun ayrıntıları">
                        <DataTable value={result.missingByColumn} dataKey="columnName" paginator rows={10}
                            rowsPerPageOptions={[10, 25, 50]} tableStyle={{ minWidth: '20rem' }}>
                            <Column field="columnName" header="Sütun adı" />
                            <Column field="missingCellCount" header="Eksik hücre sayısı" />
                        </DataTable>
                    </Card>
                </div>
                <div className="col-12"><p className="text-600">Boş ve yalnızca boşluk içeren hücreler eksik sayılır. NA, null ve N/A metinleri eksik sayılmaz.
                    Tekrarlar, tüm sütun değerleri birebir aynı olduğunda ilk satır hariç sayılır; büyük/küçük harf ve boşluklar korunur.</p></div>
            </div>
        </div>}
    </div>;
}
