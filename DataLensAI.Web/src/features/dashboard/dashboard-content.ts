export interface DashboardFeature {
    title: string;
    description: string;
    icon: string;
    to: string;
    linkLabel: string;
}

export const dashboardFeatures: readonly DashboardFeature[] = [
    { title: 'CSV Yükleme', description: 'CSV dosyanızı doğrulayın; dosya adı ve satır/sütun sayıları gibi dosya bilgilerini kaydedin.',
        icon: 'pi pi-upload', to: '/datasets/upload', linkLabel: 'CSV yükle' },
    { title: 'Veri Kalitesi Analizi', description: 'Eksik hücreleri, sütunlara göre eksik değer dağılımını ve tamamen tekrarlanan satırları inceleyin.',
        icon: 'pi pi-check-square', to: '/analyses/quality', linkLabel: 'Veri kalitesini incele' },
    { title: 'İstatistiksel Analiz', description: 'Sayısal sütunların ortalamasını, medyanını, minimumunu, maksimumunu ve standart sapmasını inceleyin.',
        icon: 'pi pi-chart-bar', to: '/analyses/statistics', linkLabel: 'İstatistikleri incele' },
    { title: 'Tek Değişkenli Anomali', description: 'Seçtiğiniz sayısal sütunda Medyan + MAD istatistiksel yöntemiyle anomali adaylarını belirleyin.',
        icon: 'pi pi-exclamation-triangle', to: '/analyses/anomalies', linkLabel: 'Tek değişkenli analizi aç' },
    { title: 'Çok Değişkenli ML.NET Anomali', description: 'Birden fazla sayısal sütunu gerçek ML.NET Randomized PCA ile birlikte değerlendirin ve anomali adaylarını inceleyin.',
        icon: 'pi pi-sitemap', to: '/analyses/multivariate', linkLabel: 'Çok değişkenli analizi aç' }
];
