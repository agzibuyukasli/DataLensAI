# DataLens AI

**Veri Analizi ve Anomali Tespit Platformu**

DataLens AI, sektör bağımsız olarak CSV dosyalarını doğrulayan; veri kalitesi, temel istatistik ve anomali
analizlerini tarayıcıda görselleştiren bir portföy projesidir. Backend ASP.NET Core
Web API, frontend React ve Sakai/PrimeReact üzerine kuruludur. Çok değişkenli
analizde gerçek ML.NET Randomized PCA kullanılır.

**Son teknik doğrulama (29 Kasım 2026):** 187/187 frontend · 267/267 backend ·
**454/454 otomatik test**, başarılı frontend/backend build ve gerçek backend/SQL
uçtan uca testi. [Güncel doğrulama raporu](docs/STEP37-1-HEALTH-FIX.md).

## Projenin amacı

Ham CSV verisini incelemeyi kolaylaştırmak ve C#, React, veri doğrulama, test ve
makine öğrenmesi araçlarını bir uygulamada birleştirmek. İşaretlenen kayıtlar
**anomali adayıdır**; kesin hata veya alan uzmanı kararı değildir.

## Temel özellikler

| Özellik | Açıklama |
|---|---|
| CSV yükleme | Dosyayı doğrular; yalnızca dosya adı, satır/sütun sayısı, UTC yükleme tarihi ve durum bilgisini SQL Server'a kaydeder. |
| Veri kalitesi | Eksik hücreleri, sütun bazında eksiklikleri ve tamamen tekrar eden satırları raporlar. |
| İstatistiksel analiz | Sayısal sütunlarda ortalama, medyan, minimum, maksimum ve popülasyon standart sapmasını hesaplar. |
| Tek değişkenli anomali | Seçilen sayısal sütunda Medyan + MAD istatistiksel yöntemini kullanır. |
| Çok değişkenli anomali | Seçilen sayısal sütunları birlikte ML.NET Randomized PCA ile değerlendirir. |
| Dashboard | Özelliklere erişim ve gerçek API bağlantı durumu sağlar; uydurma KPI veya analiz geçmişi içermez. |

CSV içeriği, analiz sonucu ve model kalıcı saklanmaz. Her analizde dosya yeniden
gönderilir; Dataset Id üzerinden saklanmış dosya analizi yapılmaz.

## Kullanılan teknolojiler

| Katman | Teknoloji / sürüm |
|---|---|
| Backend | C#, ASP.NET Core Web API, .NET 10 |
| Veritabanı | Microsoft SQL Server / Express, EF Core SQL Server 10.0.14 |
| CSV | CsvHelper 33.1.0 |
| Makine öğrenmesi | Microsoft.ML 5.0.1 — Randomized PCA |
| API dokümantasyonu | Swashbuckle.AspNetCore 10.2.3 |
| Frontend | React 19.3.1, TypeScript 7.0.2, Vite 8.3.8 |
| Arayüz | Sakai React 10.1.0 tasarımının Vite uyarlaması, PrimeReact 10.9.9 |
| Grafik / düzen | Chart.js 4.6.1, PrimeFlex 3.3.1, PrimeIcons 7.0.0 |
| Test | xUnit, ASP.NET Core WebApplicationFactory, Node.js test runner |

Frontend paketleri `package-lock.json`, yerel EF aracı `.config/dotnet-tools.json`
ile tanımlanır. Sakai uyarlaması Next.js kullanmaz; resmî Sakai Vite dağıtımı değildir.

## Sistem mimarisi

```mermaid
flowchart LR
    Browser[React / Sakai / PrimeReact] -->|multipart/form-data| API[ASP.NET Core Controllers]
    API --> CSV[Ortak CsvService doğrulaması]
    CSV --> Analysis[Kalite / İstatistik / MAD / ML.NET PCA]
    Analysis -->|JSON sonuçları| Browser
    CSV --> Upload[CSV yükleme metadata işlemi]
    Upload --> EF[EF Core / AppDbContext]
    EF --> SQL[(SQL Server)]
```

Analiz servisleri SQL Server'a erişmez. Yalnızca upload metadata kaydı ve geliştirme
veritabanı sağlık kontrolü veritabanını kullanır. Controller, servis ve DTO katmanları
ayrıdır; dependency injection kullanılır.

```text
DataLensAI/
├── .config/dotnet-tools.json       # Projeye özel dotnet-ef
├── DataLensAI.sln
├── DataLensAI.Api/
│   ├── Controllers/              # HTTP endpoint'leri ve form güvenlik filtresi
│   ├── DTOs/                     # İstek / yanıt sözleşmeleri
│   ├── Services/                 # CSV ve analiz işlemleri
│   ├── ModelBinding/             # Invariant PCA threshold bağlama
│   ├── Models/                   # Dataset entity
│   └── Data/Migrations/          # DbContext ve mevcut InitialCreate
├── DataLensAI.Api.Tests/         # Servis ve HTTP entegrasyon testleri
├── DataLensAI.Web/
│   ├── src/api/                  # Ortak API istemcisi
│   ├── src/features/             # DataLens AI özellikleri
│   ├── src/pages/                # Uygulama ve korunan Sakai demo sayfaları
│   ├── src/layout/               # Sidebar, tema ve Sakai yerleşimi
│   └── tests/                    # Otomatik testler ve tarayıcı betikleri
├── Dataset/                      # Dört sentetik CSV örneği
└── docs/                         # Portföy kontrolü ve üçüncü taraf bildirimleri
```

## Kurulum gereksinimleri

- .NET 10 SDK; doğrulanan sürüm 10.0.403.
- Node.js **24.x** ve npm; doğrulanan sürümler 24.11.1 / 11.6.2.
- Windows Authentication kullanan SQL Server veya SQL Server Express; metadata
  yükleme akışı için gereklidir. Analiz servisleri SQL bağlantısı açmaz.
- İlk bağımlılık indirmeleri için NuGet ve npm erişimi.

Aşağıdaki komutlar proje kökünden PowerShell içindir. Mevcut yapılandırmanın üzerine
yazılmaz; yeni dosyalardaki yer tutucular kendi yerel değerlerinizle değiştirilmelidir.

## SQL Server bağlantı yapılandırması

```powershell
if (!(Test-Path .\DataLensAI.Api\appsettings.Development.json)) {
    Copy-Item .\DataLensAI.Api\appsettings.Development.example.json .\DataLensAI.Api\appsettings.Development.json
}
```

Oluşturulan yerel dosyada yalnızca kendi SQL Server instance ve veritabanı adınızı
ayarlayın. Aşağıdaki değerler yer tutucudur, çalışır bağlantı bilgisi değildir:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=<SQL_SERVER_INSTANCE>;Database=<DATABASE_NAME>;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Cors": {
    "AllowedOrigins": ["http://localhost:5173"]
  }
}
```

JSON içindeki instance ayırıcı ters eğik çizgi `\\` olarak kaçırılmalıdır.
`Trusted_Connection=True` Windows Authentication kullanır. Sertifikaya güvenme ayarı
yalnızca yerel geliştirme örneğidir; üretim sertifika yapılandırması ayrıca yapılmalıdır.
Gerçek `appsettings.Development.json` Git dışında tutulur. Connection string'i README,
ekran görüntüsü veya hata raporuna eklemeyin.

## Backend kurulumu ve çalıştırma

```powershell
dotnet restore .\DataLensAI.sln
dotnet build .\DataLensAI.sln
dotnet run --project .\DataLensAI.Api --launch-profile http
```

- API: http://localhost:5108
- Genel sağlık kontrolü: http://localhost:5108/api/health
- Swagger: http://localhost:5108/swagger — yalnızca Development ortamında.

Uygulama başlangıçta migration uygulamaz. Tam CSV yükleme akışı için aşağıdaki
veritabanı hazırlığı ayrıca gereklidir. Yalnızca analiz ekranlarını kullanmak için
migration çalıştırmanız gerekmez.

## EF Core migration uygulama adımları

Bu bölüm **ilk yerel kurulum içindir**; komutlar veritabanını değiştirir. Önce hedef
sunucuyu/veritabanını ve mevcut tabloları doğrulayın. Mevcut kurulumda migration
uygulanmışsa tekrar SQL betiği çalıştırmayın. Paylaşılan veritabanlarında önce yedek,
değişiklik incelemesi ve yetkili onayı alın.

Önerilen yerel kurulum: SSMS üzerinden kendi geliştirme veritabanınızı hazırlayın,
yerel bağlantı dosyasına bu adı girin. Boş bir veritabanında mevcut `InitialCreate`
migration'ı `Datasets` ve EF'nin `__EFMigrationsHistory` tablolarını oluşturur.

```powershell
dotnet tool restore
$env:ASPNETCORE_ENVIRONMENT = 'Development'
```

Herhangi bir EF veritabanı komutundan önce yerel bağlantı ayarını ve SSMS'teki
hedef sunucu/veritabanını karşılaştırın;
[mevcut migration'ı](DataLensAI.Api/Data/Migrations/20261107113259_InitialCreate.cs)
ve [SQL inceleme betiğini](DataLensAI.Api/Data/Migrations/InitialCreate.sql) okuyun.
Betikte `USE` komutu yoktur; hedefi kendisi sabitlemez. Yeni ve doğru hedef
doğrulandıktan sonra migration durumunu inceleyin ve ilk kurulumda uygulayın:

```powershell
dotnet ef migrations list --project .\DataLensAI.Api
dotnet ef database update InitialCreate --project .\DataLensAI.Api
```

SSMS'te `Datasets` ve `__EFMigrationsHistory` tablolarını doğrulayın. Projeyi
çalıştırmak için yeni migration oluşturmayın; veritabanı silme/sıfırlama komutu yoktur.
Gerçek E2E doğrulamasında yalnız ayrı bir test veritabanı kullanıldı;
bu kurulum yönergeleri mevcut kullanıcı veritabanını sıfırlamaz.

## Frontend kurulumu ve çalıştırma

İkinci terminalde proje kökünden:

```powershell
if (!(Test-Path .\DataLensAI.Web\.env.development)) {
    Copy-Item .\DataLensAI.Web\.env.example .\DataLensAI.Web\.env.development
}
cd .\DataLensAI.Web
npm ci
npm run dev
```

Yerel ortam dosyası `VITE_API_BASE_URL=http://localhost:5108` değerini içerir.
Frontend: http://localhost:5173. Adresi değiştirirseniz Vite'ı yeniden başlatın.
Development CORS yalnızca yapılandırılmış `http://localhost:5173` origin'ine
GET/POST ve Accept/Content-Type başlıkları için izin verir; wildcard/credentials yoktur.

Sidebar'dan **Veri Setleri → CSV Yükle** veya **Analizler** altındaki dört ekranı
açın. Dosya seçip gerekli sütunları belirleyin ve ilgili analiz düğmesine basın.
Yeni dosya, sütun veya PCA eşiği seçimi eski sonucu temizler.

| Ekran | Rota |
|---|---|
| Ana Sayfa | `/` |
| CSV Yükleme | `/datasets/upload` |
| Veri Kalitesi | `/analyses/quality` |
| İstatistiksel Analiz | `/analyses/statistics` |
| Tek Değişkenli Anomali | `/analyses/anomalies` |
| Çok Değişkenli Anomali | `/analyses/multivariate` |

Frontend derleme: `npm run build`. Yerel üretim önizlemesi: `npm run preview`
(http://localhost:4173). API'ye erişen önizleme için origin ayrıca değerlendirilmelidir;
mevcut CORS yalnızca geliştirme portu 5173'e izin verir. Üretim hosting'inde React
Router yolları `index.html` dosyasına yönlendirilmelidir. [Frontend rehberi](DataLensAI.Web/README.md).

## API endpoint'leri

| Metot | Endpoint | İstek | Başarılı yanıt |
|---|---|---|---|
| GET | `/api/health` | Gövde yok | 200, `status` / `application` |
| GET | `/api/health/database` | Yalnızca Development | 200 connected ve mevcut EF bağlantısının veritabanı adı; başarısızsa 503; diğer ortamlarda 404 |
| POST | `/api/datasets/upload` | Form: `file` | 201, Dataset metadata |
| POST | `/api/quality/analyze` | Form: `file` | 200, eksik hücre ve tekrar satır özeti |
| POST | `/api/statistics/analyze` | Form: `file` | 200, sütun türleri / istatistikler / gerekçeler |
| POST | `/api/anomalies/detect` | Form: `file`, `columnName` | 200, MAD özeti ve kayıt sonuçları |
| POST | `/api/anomalies/multivariate` | Form: `file`, tekrarlanan `columnNames`, isteğe bağlı `threshold` | 200, PCA özeti, skorlar, dışlamalar ve uyarılar |

POST istekleri `multipart/form-data` kullanır. Tarayıcıda FormData gönderirken
Content-Type elle belirlenmez. CSV doğrulama/parametre hataları 400, boyut aşımı
413 döndürür; metadata kayıt başarısızlığı 503 dönebilir. Frontend hem `message`
hem model doğrulama `errors` yanıtlarını ele alır. Swagger JSON:
`/swagger/v1/swagger.json`. Metadata listeleme/silme veya analiz geçmişi endpoint'i yoktur.

PCA `columnNames` alanı JSON dizisi yerine her sütun için ayrı form parçası olmalıdır.
`threshold` isteğe bağlı **0–1 dahil** sonlu sayıdır; alan gönderilmezse **0.5**.
Noktalı `0.5`, `0.125` ve bilimsel `5e-1` tr-TR/en-US ortamlarında aynı bağlanır.
Virgüllü, boş, tekrarlanan veya NaN/Infinity değerler reddedilir. Örnek istek yalnızca
sentetik dosya üzerinde analiz yapar; veritabanına yazmaz:

```powershell
curl.exe -X POST http://localhost:5108/api/anomalies/multivariate `
  -F "file=@Dataset/datalens-pca-test.csv" `
  -F "columnNames=StudyHours" `
  -F "columnNames=ExamScore" `
  -F "threshold=0.5"
```

## CSV kuralları

- En fazla **5 MiB (5.242.880 bayt)**; `.csv` uzantısına ek olarak içerik doğrulanır.
- UTF-8 ve UTF-8 BOM desteklenir; virgül/noktalı virgül algılanır. Belirsiz ayraç
  yorumları reddedilir. Tırnaklı alanlar ve alan içi satır sonları desteklenir.
- İlk CSV kaydı başlıktır; en az bir veri kaydı gerekir. Boş/yinelenen başlıklar ve
  tutarsız sütun sayıları reddedilir. Başlıklar trim + harf duyarsız karşılaştırılır.
- Boş ve yalnızca boşluk içeren hücreler eksiktir; `NA`, `null`, `N/A` otomatik eksik değildir.
- Sayısal dönüşüm invariant kültürle ve noktalı ondalıkla yapılır; NaN/Infinity geçerli sayı değildir.
- CSV kayıt numarası fiziksel satır numarası değildir; başlık kayıt 1'dir.

`Dataset/` altındaki dört dosya sentetiktir. `student-performance.csv` istatistik,
`student-quality-test.csv` kalite, `anomaly-test.csv` MAD ve `datalens-pca-test.csv`
PCA denemeleri içindir. Gerçek upload, sentetik dosyada bile kalıcı metadata kaydı ekler.

## MAD ve ML.NET Randomized PCA

**Medyan + MAD:** Makine öğrenmesi değil, tek değişkenli istatistiksel yöntemdir.
En az 10 geçerli sayısal kayıt gerekir. MAD, medyandan mutlak sapmaların medyanıdır.
MAD pozitifken `0.6745 × |değer − medyan| / MAD > 3.5` olanlar adaydır. MAD sıfırsa
skor ve eşik `null` döner; medyandan farklı değerler ayrı kuralla işaretlenir.
Bütün değerler aynıysa aday yoktur. Küçük farklar da işaretlenebileceğinden uyarı okunmalıdır.

**Randomized PCA:** Gerçek `Microsoft.ML` eğiticisi, standartlaştırılmış seçili
sayısal sütunlardaki baskın doğrusal ilişkiden sapmayı değerlendirir. Sabit sütunlar
gerekçeleriyle dışlanır; en az iki değişken sütun kalmalıdır. Eksik hücreli kayıtlar
çıkarılır, doldurulmaz. Eğitim için **max(50, 10 × kullanılan sütun sayısı)** eksiksiz
kayıt gerekir; bu proje politikasıdır, ML.NET'in zorunlu minimumu değildir.

Mevcut sürüm `rank=1`, `seed=42` kullanır. Model aynı CSV'de eğitilip değerlendirilir;
sonuç **keşifsel** olup bağımsız doğrulama değildir. `score > threshold` aday üretir.
Skor anomali olasılığı değildir; varsayılan **0.5 evrensel doğrulanmış eşik değildir**.
Geçersiz skorlar `null` skor/kararla raporlanır ve normal sayılmaz.

## Analizlerin sınırlılıkları

- MAD, seçilen tek sütundaki dağılımı inceler; sütunlar arası ilişkileri değerlendirmez.
- Rank 1 PCA baskın doğrusal ilişkiyi temsil eder; doğrusal olmayan, çok kümeli veya
  yüksek boyutlu veride farklı normal davranışları ayıramayabilir.
- Aynı veriyle eğitim/değerlendirme ve eğitimdeki uç değerler sonucu etkileyebilir.
- Sayısal olmayan sütunlar istatistik yanıtından atılmaz; tür ve `reason` gösterilir.
  İstatistik için boş olmayan bütün hücreler sonlu sayıya dönüşebilmelidir.
- Tekrar satırlar bütün ayrıştırılmış hücrelerin ordinal, harf/boşluk duyarlı eşitliğiyle
  sayılır; ilk kayıt özgündür. Sektöre özel kimlik veya geçerlilik kuralı yoktur.
- Başlıksız metin dosyasında ilk kaydın veri mi başlık mı olduğu her zaman anlaşılamaz.
- Kimlik doğrulama, kullanıcı hesabı, kalıcı analiz geçmişi ve üretim dağıtımı hazır değildir.

## Testlerin çalıştırılması

Proje kökünden:

```powershell
dotnet test .\DataLensAI.sln
dotnet build .\DataLensAI.sln
```

Frontend klasöründe:

```powershell
npm test
npm run build
```

Son yerel kontrol: **187/187 frontend**, **267/267 backend**, toplam **454/454**
başarılı; backend build 0 hata / 0 uyarı. Backend otomatik testleri test
DbContext/bağlantı double'larını kullanır; gerçek SQL Server'a bağlanmaz.
Frontend testleri API sözleşmesi, hata, doğrulama ve sonuç temizleme durumlarını kapsar.

Çalışan yerel API ile frontend klasöründen:

```powershell
node tests/http/threshold-contract.mjs http://localhost:5108
```

Bu kontrol sentetik PCA isteklerini ve Swagger sözleşmesini doğrular. Gerçek Chrome
testleri `tests/browser/` altındadır; özel test profili ve API/Vite süreçleri gerektirir.
Ayrıntılar frontend rehberindedir. Ayrıca [gerçek E2E testinde](docs/STEP37-E2E-RESULTS.md)
React, API ve SQL Server ayrı test veritabanıyla birlikte doğrulandı; sentetik
upload bir metadata kaydı oluşturdu. Bu test, bellek içi otomatik testlerden ve
eski mock içeren tarayıcı betiklerinden ayrıdır. [Son health regresyonu](docs/STEP37-1-HEALTH-FIX.md)
gerçek backend ile dashboard'u açık/koyu, masaüstü/mobil olarak doğruladı.
Gerçek upload testleri kalıcı metadata yazar; ayrı ve onaylı hedef kullanın.
GitHub Actions, canlı demo, deployment ve coverage rozeti henüz yoktur.

## Güvenlik ve veri saklama yaklaşımı

- Yalnızca upload metadata bilgisi SQL Server'da saklanır; CSV içeriği veritabanına yazılmaz.
- Multipart işlemi bellekte başlar, gerekirse ignore edilen `.upload-temp/` altında
  geçici tampon kullanır; ASP.NET Core istek sonunda tamponu temizler. Dosya arşivi değildir.
- Dosya boyutu istek işleme ve servis katmanlarında sınırlıdır; dosya adı yol olarak kullanılmaz.
- CSV hücreleri/analiz değerleri loglanmaz. İstemciye ayrıntılı SQL hatası gönderilmez;
  sunucu hata logları özel tutulmalıdır.
- Gerçek `.env*`, yerel appsettings, paket/derleme çıktıları, test raporları ve tarayıcı
  profilleri Git dışında tutulur. Yalnızca güvenli örnek ayarlar paylaşılır.
- `VITE_*` değişkenleri herkese açık frontend çıktısına girer; parola/anahtar içeremez.
- CORS kimlik doğrulama yerine geçmez. İnternete açmadan önce HTTPS, erişim kontrolü,
  istek hız sınırı ve dağıtım ayarları ayrıca değerlendirilmelidir.

## Ekran görüntüleri

Bu README'ye henüz portföy ekran görüntüsü eklenmedi; aşağıdaki alanlar yer tutucudur.
Yerel test ekran görüntüleri Git dışındadır. Yalnızca sentetik
veriyle, bağlantı ayarları ve kişisel bilgiler görünmeden görüntü alınmalıdır.

| Planlanan görüntü | Durum |
|---|---|
| DataLens AI ana sayfa / API bağlantısı | Eklenecek |
| CSV yükleme metadata sonucu | Eklenecek |
| Veri kalitesi grafiği ve tablosu | Eklenecek |
| İstatistiksel analiz | Eklenecek |
| MAD aday kayıtları | Eklenecek |
| ML.NET PCA skorları ve uyarıları | Eklenecek |

## Proje lisansı ve üçüncü taraf bildirimleri

DataLens AI'nin özgün kodları [MIT License](LICENSE) ile lisanslanmıştır.
Telif satırı kullanıcı tarafından **2026 — Aslı ağzıbüyük** olarak açıkça onaylanmıştır.
Bu proje lisansı üçüncü taraf kod, font, ikon veya görsellerin lisanslarını
**değiştirmez**; bu bileşenler kendi lisans ve telif koşullarına tabidir.

Sakai tasarımı ve orijinal telif bildirimi [LICENSE-SAKAI.md](DataLensAI.Web/LICENSE-SAKAI.md)
ile korunur. [Kaynak kaydı](DataLensAI.Web/SAKAI-SOURCE.json) kullanılan commit'i belirtir.
Kalan demo login/CRUD/UI Kit sayfaları gerçek DataLens AI özellikleri değildir.
G01–G03'te yedi demo rotası kontrollü kaldırıldı; tüm demo sayfaları kaldırılmış değildir.
Header/footer ve ilgili sayfalarda özgün DataLens AI logo/favicon'u kullanılır;
Sakai kaynak/lisans bildirimleri korunur.

Sakai, kurulu PrimeReact, PrimeFlex ve **PrimeIcons 7.0.0 MIT** bildirimlerine sahiptir.
ADIM 31.3'te registry bütünlüğü/lisansı doğrulanarak 8.0.2'den 7.0.0'a geçildi;
diğer paket sürümleri ve ikon sınıfları korundu. [PrimeIcons MIT metni](docs/third-party/PrimeIcons-7.0.0-MIT.txt)
production build'e de taşınır. [126 tema fontunun tam lisans/telifleri](docs/licenses/README.md)
repo ve public dağıtım bildirimlerinde tamamlandı.
[Tam frontend runtime lisans paketi](DataLensAI.Web/public/third-party-notices/frontend-runtime-LICENSES.txt)
Sakai, runtime bağımlılıkları ve ilgili BSD metinlerini içerir; build'e aynen kopyalanır.
[Lisans/hash eşlemesi](docs/STEP36-1-LICENSE-MAP.csv) ve
[görsel bazında güncel kararlar](docs/STEP36-IMAGE-DECISIONS.csv) dağıtım kapsamını belgeler.
İki somut fotoğraf hak konusu, ilgili tüketicisiz dosyalar kaldırılarak kapatıldı;
kalan görsellerin ayrı lisans dosyasının olmaması otomatik engel sayılmadı.
[Üçüncü taraf incelemesi](docs/THIRD-PARTY-NOTICES.md) ve
[yayın düzeltmeleri](docs/STEP36-1-RELEASE-FIXES.md) ayrıntıları içerir.
Eski denetim raporları tarihsel kayıt olarak korunur; güncel durum için son raporlar esas alınır.

## Gelecek geliştirmeler

Aşağıdakiler plan/öneridir; mevcut özellik değildir:

- Sentetik verili ekran görüntüleri ve otomatik CI kontrolleri eklemek.
- Bağımsız doğrulama verisiyle PCA değerlendirmesini ve eşik seçimini araştırmak.
- Üretim dağıtımı için erişim, HTTPS ve kaynak kullanım politikalarını hazırlamak.
