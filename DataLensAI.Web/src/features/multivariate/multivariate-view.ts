import type { ColumnStatistics } from '../../api/statistics-response';
import type { MultivariateAnomalyRecord } from '../../api/multivariate-response';

export function numericColumnOptions(columns: ColumnStatistics[]) {
    return columns.filter(c => c.detectedType === 'numeric').map(c => ({ value: c.columnName,
        label: c.columnName + (c.statistics!.minimum === c.statistics!.maximum ? ' (sabit)' : '') }));
}
export function validatePcaSelection(columns: string[], available: string[]): string | null {
    if (columns.length < 2 || new Set(columns.map(c => c.trim().toLowerCase())).size !== columns.length)
        return 'En az iki farklı sayısal sütun seçin.';
    if (columns.some(c => !available.includes(c))) return 'Seçim CSV içindeki sayısal sütunlardan yapılmalıdır.';
    return null;
}
export function validatePcaThreshold(value: number | null): string | null {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1
        ? null : 'Karar eşiği 0 ile 1 arasında geçerli bir sayı olmalıdır.';
}
export function multivariateErrorMessage(error: unknown, inspecting = false): string {
    const info = typeof error === 'object' && error !== null ? error as { status?: number; kind?: string; code?: string } : {};
    if (info.status === 413) return 'Dosya veya istek çok büyük. En fazla 5 MB büyüklüğünde bir CSV seçin.';
    if (info.status === 400) {
        const messages: Record<string, string> = {
            'column-not-found': 'Seçilen sütunlardan biri CSV başlıklarında bulunamadı. Dosyayı yeniden seçin.',
            selection: 'En az iki farklı sayısal sütun seçin.', threshold: 'Karar eşiği 0 ile 1 arasında olmalıdır.',
            'constant-columns': 'Sabit sütunlar çıkarılınca iki değişken sayısal sütun kalmıyor. Başka sütunlar seçin.',
            'no-complete-records': 'Seçilen sütunlarda eksiksiz kayıt yok. Eksik değerler otomatik doldurulmaz.',
            'insufficient-records': 'Yeterli eksiksiz kayıt yok. En az max(50, 10 × kullanılan sütun sayısı) kayıt gerekir; bu bir proje politikasıdır.',
            'non-numeric': 'Seçilen sütunlarda geçerli sonlu sayı olmayan değerler var. Metin, NaN ve Infinity kabul edilmez; ondalık ayırıcı olarak nokta kullanın.',
            precision: 'Bu veriyle sayısal olarak güvenilir PCA değerlendirmesi yapılamadı. Sütunların değişkenliğini ve bağımlılığını kontrol edin.'
        };
        return Object.hasOwn(messages, info.code ?? '') ? messages[info.code!]
            : 'CSV doğrulanamadı. UTF-8 kodlamasını, başlıkları ve satırların sütun sayılarını kontrol edin.';
    }
    if (info.kind === 'configuration') return 'API bağlantı ayarları eksik veya geçersiz.';
    if (info.kind === 'network') return 'API’ye ulaşılamadı. API’nin çalıştığını ve bağlantınızı kontrol edin.';
    if (info.kind === 'timeout') return 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin.';
    if (info.kind === 'cancelled') return 'İstek iptal edildi.';
    if (info.kind === 'invalid-response') return inspecting ? 'API beklenen sütun listesini döndürmedi.' : 'API beklenen çok değişkenli analiz yanıtını döndürmedi.';
    return inspecting ? 'CSV başlıkları ve sayısal sütunlar okunamadı. Lütfen tekrar deneyin.' : 'Çok değişkenli analiz tamamlanamadı. Lütfen daha sonra tekrar deneyin.';
}
export function pcaRecordStatus(record: MultivariateAnomalyRecord) {
    return record.score === null ? 'Değerlendirilmedi' : record.isAnomaly ? 'Anomali adayı' : 'Normal';
}
export function buildPcaSeries(records: MultivariateAnomalyRecord[]) {
    const normal: { x: number; y: number }[] = [], anomalies: { x: number; y: number }[] = [];
    for (const record of records) {
        if (record.score === null) continue;
        (record.isAnomaly ? anomalies : normal).push({ x: record.rowNumber, y: record.score });
    }
    return { normal, anomalies };
}
export function createPcaForm(file: File, columns: string[], threshold: number): FormData {
    const form = new FormData(); form.append('file', file, file.name);
    for (const column of columns) form.append('columnNames', column);
    form.append('threshold', serializePcaThreshold(threshold));
    return form;
}
export function serializePcaThreshold(value: number): string {
    if (validatePcaThreshold(value)) throw new Error('Invalid PCA threshold');
    // Standard JavaScript numeric text uses an invariant dot, independent of UI locale.
    return String(value);
}
