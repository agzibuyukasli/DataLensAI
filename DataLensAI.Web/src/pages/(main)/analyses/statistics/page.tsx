import { useEffect, useRef, useState } from 'react';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { FileUpload, type FileUploadHandlerEvent } from 'primereact/fileupload';
import { Message } from 'primereact/message';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import { analyzeStatistics } from '@/api/statistics';
import type { ColumnStatistics, NumericStatistics, StatisticalAnalysisResponse } from '@/api/statistics-response';
import { MAX_CSV_BYTES, validateCsvFile } from '@/features/datasets/upload-validation';
import { formatStatistic, statisticsErrorMessage } from '@/features/statistics/statistics-view';

const metricLabels: { key: keyof NumericStatistics; label: string }[] = [
    { key: 'mean', label: 'Ortalama' }, { key: 'median', label: 'Medyan' },
    { key: 'minimum', label: 'Minimum' }, { key: 'maximum', label: 'Maksimum' },
    { key: 'standardDeviation', label: 'Standart sapma' }
];
const typeLabels = { numeric: 'Sayısal', text: 'Metin', empty: 'Boş' };
function statisticValue(value: number | null | undefined) {
    return <span title={value == null ? undefined : String(value)}>{formatStatistic(value)}</span>;
}

export default function StatisticalAnalysisPage() {
    const active = useRef(true);
    const revision = useRef(0);
    const submitting = useRef(false);
    const controller = useRef<AbortController | null>(null);
    const uploader = useRef<FileUpload>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<StatisticalAnalysisResponse | null>(null);

    useEffect(() => {
        active.current = true;
        return () => { active.current = false; revision.current++; controller.current?.abort(); };
    }, []);

    function clearResult() {
        revision.current++; controller.current?.abort(); submitting.current = false;
        setLoading(false); setError(null); setResult(null);
    }

    async function analyze(event: FileUploadHandlerEvent) {
        if (submitting.current) return;
        if (event.files.length !== 1) { setError('Lütfen tek bir CSV dosyası seçin.'); return; }
        const validation = validateCsvFile(event.files[0]);
        if (validation) { setError(validation); return; }
        const current = ++revision.current;
        const request = new AbortController(); controller.current = request;
        submitting.current = true; setLoading(true); setError(null); setResult(null);
        try {
            const response = await analyzeStatistics(event.files[0], request.signal);
            if (active.current && current === revision.current) {
                uploader.current?.setFiles([]);
                setResult(response);
            }
        } catch (failure) {
            if (active.current && current === revision.current) setError(statisticsErrorMessage(failure));
        } finally {
            if (active.current && current === revision.current) { submitting.current = false; setLoading(false); }
        }
    }

    const numericColumns = result?.columns.filter(column => column.detectedType === 'numeric') ?? [];
    const count = (value: number) => new Intl.NumberFormat('tr-TR').format(value);

    return <div className="grid" data-testid="statistics-analysis-page">
        <div className="col-12">
            <Card title="İstatistiksel Analiz" subTitle="Analizler">
                <p className="text-600">UTF-8 CSV dosyanızı seçin. En fazla 5 MB; ilk satır sütun başlıkları olmalıdır.</p>
                <p className="text-600">Dosyanız kalıcı olarak saklanmaz. Analiz için dosyayı yeniden seçmeniz gerekir.</p>
                {error && <div role="alert" className="mb-3"><Message severity="error" text={error} /></div>}
                {result && <div role="status" className="mb-3"><Message severity="success" text="İstatistiksel analiz tamamlandı." /></div>}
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
                    <p>Dosya gönderiliyor ve istatistikler hesaplanıyor…</p><ProgressBar mode="indeterminate" />
                </div>}
            </Card>
        </div>
        {result && <div className="col-12" data-testid="statistics-analysis-result">
            <div className="grid">
                <div className="col-12">
                    <Card title="Sütun istatistikleri">
                        <p data-testid="statistics-dimensions">{count(result.rowCount)} veri satırı · {count(result.columnCount)} sütun · {count(numericColumns.length)} sayısal sütun</p>
                        <p className="text-600">Geçerli değer sayısı, sayıya dönüştürülebilen sonlu hücrelerin sayısıdır; metin içeren karma sütunlarda da sıfırdan büyük olabilir.</p>
                        <p className="text-600">Gösterimde en fazla 4 ondalık kullanılır; çok küçük/büyük sayılar bilimsel gösterilir. Tam değer, sayının üzerine gelindiğinde görünür. Standart sapma popülasyon formülüyle hesaplanır.</p>
                        <div data-testid="statistics-table">
                            <DataTable value={result.columns} dataKey="columnName" paginator rows={10} rowsPerPageOptions={[10, 25, 50]}
                                tableStyle={{ minWidth: '100rem' }}>
                                <Column field="columnName" header="Sütun adı" />
                                <Column field="detectedType" header="Veri türü" body={(column: ColumnStatistics) =>
                                    <Tag value={typeLabels[column.detectedType]} severity={column.detectedType === 'numeric' ? 'success' : column.detectedType === 'empty' ? 'warning' : 'info'} />} />
                                <Column field="validValueCount" header="Geçerli değer sayısı" />
                                <Column field="missingValueCount" header="Eksik değer sayısı" />
                                <Column field="nonNumericValueCount" header="Sayısal olmayan değer sayısı" />
                                {metricLabels.map(metric => <Column key={metric.key} header={metric.label}
                                    body={(column: ColumnStatistics) => statisticValue(column.statistics?.[metric.key])} />)}
                                <Column field="reason" header="Açıklama" body={(column: ColumnStatistics) => column.reason ?? '—'} />
                            </DataTable>
                        </div>
                        {numericColumns.length === 0 && <div className="mt-3"><Message severity="info" text="İstatistik hesaplanabilecek sayısal sütun bulunamadı. Her sütun için açıklama tabloda gösterilmiştir." /></div>}
                    </Card>
                </div>
                {numericColumns.map(column => <div key={column.columnName} className="col-12 md:col-6 xl:col-4" data-testid="numeric-statistics-card">
                    <Card title={<span className="block overflow-hidden text-overflow-ellipsis" title={column.columnName}>{column.columnName}</span>}
                        subTitle={`${count(column.validValueCount)} geçerli · ${count(column.missingValueCount)} eksik değer`}>
                        <dl className="m-0">
                            {metricLabels.map(metric => <div key={metric.key} className="flex justify-content-between gap-3 mb-3">
                                <dt className="text-600">{metric.label}</dt><dd className="m-0 font-semibold">{statisticValue(column.statistics![metric.key])}</dd>
                            </div>)}
                        </dl>
                    </Card>
                </div>)}
            </div>
        </div>}
    </div>;
}
