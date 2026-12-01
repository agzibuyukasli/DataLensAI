export function qualityErrorMessage(error: unknown): string {
    const info = typeof error === 'object' && error !== null ? error as { kind?: string; status?: number } : {};
    if (info.status === 400) return 'CSV doğrulanamadı. UTF-8 kodlamasını, sütun başlıklarını ve satırlardaki sütun sayılarını kontrol edin.';
    if (info.status === 413) return 'Dosya veya istek çok büyük. En fazla 5 MB büyüklüğünde bir CSV seçin.';
    if (info.kind === 'configuration') return 'API bağlantı ayarları eksik veya geçersiz. Yapılandırmayı kontrol edin.';
    if (info.kind === 'network') return 'API’ye ulaşılamadı. API’nin çalıştığını ve bağlantınızı kontrol edip analizi tekrar deneyin.';
    if (info.kind === 'timeout') return 'Analiz yanıtı zaman aşımına uğradı. Lütfen tekrar deneyin.';
    if (info.kind === 'cancelled') return 'Analiz isteği iptal edildi.';
    if (info.kind === 'invalid-response') return 'API beklenen analiz yanıtını döndürmedi. Lütfen daha sonra tekrar deneyin.';
    return 'Veri kalitesi analizi tamamlanamadı. Lütfen daha sonra tekrar deneyin.';
}
