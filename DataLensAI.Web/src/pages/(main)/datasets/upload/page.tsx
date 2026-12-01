import { useEffect, useRef, useState } from 'react';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { FileUpload, type FileUploadHandlerEvent } from 'primereact/fileupload';
import { Message } from 'primereact/message';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import { uploadDataset } from '@/api/datasets';
import type { DatasetResponse } from '@/api/dataset-response';
import { MAX_CSV_BYTES, uploadErrorMessage, validateCsvFile } from '@/features/datasets/upload-validation';

export default function CsvUploadPage() {
    const uploader = useRef<FileUpload>(null);
    const controller = useRef<AbortController | null>(null);
    const active = useRef(true);
    const submitting = useRef(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<DatasetResponse | null>(null);

    useEffect(() => {
        active.current = true;
        return () => { active.current = false; controller.current?.abort(); };
    }, []);

    async function upload(event: FileUploadHandlerEvent) {
        if (submitting.current) return;
        const files = event.files;
        if (files.length !== 1) { setError('Lütfen tek bir CSV dosyası seçin.'); return; }
        const validation = validateCsvFile(files[0]);
        if (validation) { setError(validation); return; }
        submitting.current = true;
        controller.current = new AbortController();
        setUploading(true);
        setError(null);
        setResult(null);
        try {
            const dataset = await uploadDataset(files[0], controller.current.signal);
            if (active.current) {
                uploader.current?.clear();
                setResult(dataset);
            }
        } catch (failure) {
            if (active.current) setError(uploadErrorMessage(failure));
        } finally {
            submitting.current = false;
            if (active.current) setUploading(false);
        }
    }

    return (
        <div className="grid" data-testid="csv-upload-page">
            <div className="col-12">
                <Card title="CSV Yükle" subTitle="Veri Setleri">
                    <p className="text-600">UTF-8 CSV dosyanızı seçin. En fazla 5 MB; ilk satır sütun başlıkları olmalıdır.</p>
                    <p className="text-600">Yalnızca dosya adı, satır/sütun sayıları, yükleme tarihi ve durum bilgisi kaydedilir.</p>
                    {error && <div className="mb-3" role="alert"><Message severity="error" text={error} /></div>}
                    {result && <div className="mb-3" role="status"><Message severity="success" text="CSV doğrulandı ve veri seti bilgileri kaydedildi." /></div>}
                    <FileUpload ref={uploader} name="file" accept=".csv" multiple={false}
                        maxFileSize={MAX_CSV_BYTES} customUpload uploadHandler={event => void upload(event)}
                        disabled={uploading} chooseLabel="CSV seç" uploadLabel="Yükle" cancelLabel="Seçimi temizle"
                        invalidFileSizeMessageSummary="{0}: Dosya çok büyük."
                        invalidFileSizeMessageDetail="En fazla 5 MB büyüklüğünde bir CSV seçin."
                        onSelect={event => { setResult(null); if (event.files[0]) setError(validateCsvFile(event.files[0])); }}
                        onValidationFail={file => { setResult(null); setError(validateCsvFile(file) ?? 'Lütfen tek bir geçerli CSV dosyası seçin.'); }}
                        onClear={() => setError(null)}
                        onRemove={() => setError(null)}
                        emptyTemplate={<p className="m-0">CSV dosyasını buraya sürükleyin veya “CSV seç” düğmesini kullanın.</p>} />
                    {uploading && <div className="mt-3" role="status" aria-live="polite" aria-busy="true">
                        <p>Yükleniyor ve CSV doğrulanıyor… Lütfen bekleyin.</p>
                        <ProgressBar mode="indeterminate" />
                    </div>}
                </Card>
            </div>
            {result && <div className="col-12" data-testid="dataset-upload-result">
                <Card title="Yüklenen veri seti" subTitle={`Kayıt #${result.id}`}>
                    <DataTable value={[result]} dataKey="id" tableStyle={{ minWidth: '42rem' }}>
                        <Column field="fileName" header="Dosya adı" />
                        <Column field="rowCount" header="Satır sayısı" />
                        <Column field="columnCount" header="Sütun sayısı" />
                        <Column field="uploadedAt" header="Yükleme tarihi (yerel saat)" body={(dataset: DatasetResponse) =>
                            <time dateTime={dataset.uploadedAt}>{new Intl.DateTimeFormat('tr-TR',
                                { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dataset.uploadedAt))}</time>} />
                        <Column field="status" header="Durum" body={(dataset: DatasetResponse) => <Tag severity="success" value={dataset.status} />} />
                    </DataTable>
                </Card>
            </div>}
        </div>
    );
}
