import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Link } from 'react-router-dom';
import ApiConnectionStatus from '@/components/ApiConnectionStatus';
import { dashboardFeatures } from '@/features/dashboard/dashboard-content';

export default function Dashboard() {
    return <div className="grid" data-testid="datalens-dashboard">
        <div className="col-12">
            <Card>
                <h1 className="text-3xl md:text-4xl line-height-3 mt-0 mb-3">DataLens AI — Veri Analizi ve Anomali Tespit Platformu</h1>
                <p className="text-600 text-lg line-height-3 m-0">CSV verilerinizi inceleyin, veri kalitesini değerlendirin ve anomali adaylarını keşfedin.</p>
            </Card>
        </div>
        <div className="col-12"><ApiConnectionStatus /></div>
        <div className="col-12"><h2 className="text-2xl mb-0">Analizinize başlayın</h2></div>
        {dashboardFeatures.map(feature => <div key={feature.to} className="col-12 md:col-6 xl:col-4 flex min-w-0" data-testid="dashboard-feature">
            <Card className="w-full min-w-0" pt={{ body: { className: 'h-full flex flex-column' }, content: { className: 'flex-1' } }}
                title={<h3 className="text-xl line-height-3 m-0 white-space-normal">
                    <i className={`${feature.icon} text-primary text-2xl mr-3`} aria-hidden="true" />
                    {feature.title}
                </h3>}
                footer={<Link to={feature.to} className="p-button p-button-outlined" aria-label={feature.linkLabel}>
                    <span className="p-button-label">{feature.linkLabel}</span>
                </Link>}>
                <p className="text-600 line-height-3 m-0">{feature.description}</p>
            </Card>
        </div>)}
        <div className="col-12">
            <Card title={<h2 className="text-2xl m-0">Nasıl Çalışır?</h2>}>
                <ol className="m-0 pl-3 line-height-3" data-testid="dashboard-workflow">
                    <li className="mb-3"><strong>CSV seçimi:</strong> İncelemek istediğiniz UTF-8 CSV dosyasını ilgili ekranda seçin. Dosya boyutu en fazla 5 MB olabilir.</li>
                    <li className="mb-3"><strong>Analiz yöntemi:</strong> Veri kalitesi, istatistik veya anomali analiziyle ihtiyacınıza uygun incelemeyi yapın; gereken sütun ve eşik seçimlerini belirleyin.</li>
                    <li><strong>Sonuçların görselleştirilmesi:</strong> Sonuçları özet kartları, tablolar ve uygun analizlerde grafiklerle inceleyin. Anomali adayları kesin hata olarak değerlendirilmemelidir.</li>
                </ol>
                <div className="mt-4" data-testid="dashboard-storage-note">
                    <Message severity="info" text="CSV içerikleri ve analiz sonuçları kalıcı saklanmaz. Her analizde dosyanızı yeniden seçin. CSV Yükleme yalnızca dosya bilgilerini kaydeder; analiz yapmak için önceden yükleme kaydı oluşturmanız gerekmez." />
                </div>
            </Card>
        </div>
    </div>;
}
