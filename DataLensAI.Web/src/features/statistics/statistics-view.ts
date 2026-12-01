const decimal = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 4 });
const scientific = new Intl.NumberFormat('tr-TR', { notation: 'scientific', maximumSignificantDigits: 6 });

// Presentation only: keep the original API doubles in state, including their precision.
export function formatStatistic(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) return '—';
    const magnitude = Math.abs(value);
    if (magnitude !== 0 && (magnitude < 0.0001 || magnitude >= 1e12)) return scientific.format(value);
    return decimal.format(Object.is(value, -0) ? 0 : value);
}

export function statisticsErrorMessage(error: unknown): string {
    const info = typeof error === 'object' && error !== null ? error as { kind?: string; status?: number } : {};
    if (info.status === 400) return 'CSV doğrulanamadı. UTF-8 kodlamasını, sütun başlıklarını ve satırlardaki sütun sayılarını kontrol edin.';
    if (info.status === 413) return 'Dosya veya istek çok büyük. En fazla 5 MB büyüklüğünde bir CSV seçin.';
    if (info.kind === 'configuration') return 'API bağlantı ayarları eksik veya geçersiz. Yapılandırmayı kontrol edin.';
    if (info.kind === 'network') return 'API’ye ulaşılamadı. API’nin çalıştığını ve bağlantınızı kontrol edip analizi tekrar deneyin.';
    if (info.kind === 'timeout') return 'İstatistiksel analiz yanıtı zaman aşımına uğradı. Lütfen tekrar deneyin.';
    if (info.kind === 'cancelled') return 'Analiz isteği iptal edildi.';
    if (info.kind === 'invalid-response') return 'API beklenen istatistik yanıtını döndürmedi. Lütfen daha sonra tekrar deneyin.';
    return 'İstatistiksel analiz tamamlanamadı. Lütfen daha sonra tekrar deneyin.';
}
