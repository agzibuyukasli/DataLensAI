export const MAX_CSV_BYTES = 5 * 1024 * 1024;

export function validateCsvFile(file: Pick<File, 'name' | 'size'>): string | null {
    if (!file.name.toLowerCase().endsWith('.csv')) return 'Yalnızca .csv uzantılı dosyalar yüklenebilir.';
    if (file.size > MAX_CSV_BYTES) return 'Dosya boyutu en fazla 5 MB olabilir.';
    if (file.size === 0) return 'Boş dosya yüklenemez.';
    return null;
}

export function uploadErrorMessage(error: unknown): string {
    const info = typeof error === 'object' && error !== null ? error as { status?: number; kind?: string } : {};
    if (info.status === 400) return 'CSV dosyası doğrulanamadı. UTF-8 kodlamasını, başlıkları ve satırlardaki sütun sayılarını kontrol edin.';
    if (info.status === 413) return 'Dosya veya yükleme isteği çok büyük. En fazla 5 MB büyüklüğünde bir CSV seçin.';
    if (info.status === 503) return 'Dosya bilgileri kaydedilemedi. Lütfen daha sonra tekrar deneyin.';
    if (info.kind === 'configuration') return 'API bağlantı ayarları eksik veya geçersiz. Yapılandırmayı kontrol edin.';
    if (info.kind === 'network' || info.kind === 'timeout' || info.kind === 'cancelled')
        return 'Yükleme sonucu alınamadı. API bağlantısını kontrol edin. Kayıt oluşmuş olabilir; aynı dosyayı yeniden yüklemeden önce kontrol edin.';
    if (info.kind === 'invalid-response')
        return 'API beklenen kayıt yanıtını döndürmedi. Kayıt oluşmuş olabilir; yeniden yüklemeden önce kontrol edin.';
    return 'Yükleme tamamlanamadı. Lütfen API durumunu kontrol edin.';
}
