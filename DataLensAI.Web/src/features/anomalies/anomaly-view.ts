import type { AnomalyRecord } from '../../api/anomaly-response';

export function validateColumnName(value: string): string | null {
    return value.trim() ? null : 'Lütfen CSV başlığındaki sayısal sütun adını girin.';
}

export function anomalyErrorMessage(error: unknown): string {
    const info = typeof error === 'object' && error !== null ? error as { kind?: string; status?: number; code?: string } : {};
    if (info.status === 400) {
        if (info.code === 'column-not-found') return 'Bu sütun CSV başlıklarında bulunamadı. Sütun adını kontrol edin.';
        if (info.code === 'insufficient-records') return 'Yeterli sayısal kayıt yok. Eksik hücreler analiz edilmez; daha fazla geçerli kayıt içeren bir dosya seçin.';
        if (info.code === 'non-numeric-column') return 'Seçilen sütunda geçerli sonlu sayı olmayan değerler var. Metin, NA, null, NaN ve Infinity kabul edilmez; ondalık ayırıcı olarak nokta kullanın.';
        return 'CSV veya sütun doğrulanamadı. UTF-8 kodlamasını, sütun adını, başlıkları ve satırların sütun sayılarını kontrol edin.';
    }
    if (info.status === 413) return 'Dosya veya istek çok büyük. En fazla 5 MB büyüklüğünde bir CSV seçin.';
    if (info.kind === 'configuration') return 'API bağlantı ayarları eksik veya geçersiz. Yapılandırmayı kontrol edin.';
    if (info.kind === 'network') return 'API’ye ulaşılamadı. API’nin çalıştığını ve bağlantınızı kontrol edip analizi tekrar deneyin.';
    if (info.kind === 'timeout') return 'Anomali analizi yanıtı zaman aşımına uğradı. Lütfen tekrar deneyin.';
    if (info.kind === 'cancelled') return 'Analiz isteği iptal edildi.';
    if (info.kind === 'invalid-response') return 'API beklenen anomali yanıtını döndürmedi. Lütfen daha sonra tekrar deneyin.';
    return 'Anomali analizi tamamlanamadı. Lütfen daha sonra tekrar deneyin.';
}

export interface AnomalyPoint { x: number; y: number; originalValue: number }
export function buildAnomalySeries(records: AnomalyRecord[]) {
    const peak = records.reduce((maximum, record) => Math.max(maximum, Math.abs(record.value)), 0);
    // Avoid overflowing Chart.js axis arithmetic on finite but extreme observations.
    const scale = peak > 1e100 || peak > 0 && peak < 1e-100 ? peak : 1;
    const normal: AnomalyPoint[] = [], anomalies: AnomalyPoint[] = [];
    for (const record of records) {
        (record.isAnomaly ? anomalies : normal).push({ x: record.rowNumber, y: record.value / scale, originalValue: record.value });
    }
    return { normal, anomalies, scale };
}
