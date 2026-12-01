# DataLensAI.Web

DataLens AI'nin React + Vite frontend'i. Resmî **Sakai React 10.1.0** tasarımının
yerel uyarlamasıdır; Next.js içermez ve resmî bir Sakai Vite dağıtımı değildir.

[Proje rehberi, backend ve veritabanı kurulumu](../README.md) ·
[Demo envanteri / portföy kontrolü](../docs/PORTFOLIO-REVIEW.md) ·
[Üçüncü taraf lisansları](../docs/THIRD-PARTY-NOTICES.md)

## Kurulum

Node.js **24.x** ve npm gereklidir. Proje kökünden, mevcut ayarı ezmeden:

```powershell
if (!(Test-Path .\DataLensAI.Web\.env.development)) {
    Copy-Item .\DataLensAI.Web\.env.example .\DataLensAI.Web\.env.development
}
cd .\DataLensAI.Web
npm ci
npm run dev
```

Uygulama http://localhost:5173 üzerinde açılır; port doluysa başka porta geçmez.
Backend ayrı terminalde http://localhost:5108 üzerinde çalışmalıdır. Örnek ayar:

```dotenv
VITE_API_BASE_URL=http://localhost:5108
```

Ortam dosyasını değiştirince Vite'ı yeniden başlatın. `VITE_*` değerleri frontend'e
dahil edilir; gizli bilgi değildir ve parola/anahtar içeremez. Gerçek `.env*`
dosyaları ignore edilir; yalnızca `.env.example` paylaşılır.

## Kullanım

| Ekran | Rota | İşlev |
|---|---|---|
| Ana Sayfa | `/` | Özellik kartları, API bağlantısı, çalışma akışı |
| CSV Yükle | `/datasets/upload` | Yalnızca metadata kaydeden gerçek upload |
| Veri Kalitesi | `/analyses/quality` | Eksik hücre ve tekrar satır analizi |
| İstatistiksel Analiz | `/analyses/statistics` | Sütun türleri, istatistik ve gerekçeler |
| Tek Değişkenli Anomali | `/analyses/anomalies` | Medyan + MAD istatistiksel yöntemi |
| Çok Değişkenli Anomali | `/analyses/multivariate` | Gerçek ML.NET Randomized PCA |

Sakai sidebar'dan ilgili sayfaya geçin, UTF-8 CSV seçin ve gerekli sütunları belirtin.
Dosya sınırı 5 MiB'dır. Frontend kontrolleri backend doğrulamasının yerine geçmez.
Dosya yeniden seçildiğinde ve sütun/eşik değiştiğinde eski sonuç temizlenir.
Analizler SQL Server'a yazmaz; upload ise kalıcı metadata ekler.

PCA'da en az iki sütun seçilir. UI yerel ondalık gösterimi kullanabilir; FormData
`threshold` değeri standart invariant `0.5` olarak gönderilir. `5e-1` desteklenir;
virgüllü iletim biçimi reddedilir. Eşik olasılık değildir; 0.5 evrensel eşik değildir.
Model aynı CSV'de eğitilir/değerlendirilir ve sonuç keşifseldir. Null skorlar sıfır
veya normal kayıt gibi sunulmaz. MAD makine öğrenmesi değildir.

## Kaynak yapısı

- `src/api/`: ortam tabanlı ortak API istemcisi; HTTP/ağ/yanıt sözleşmesi kontrolleri.
- `src/features/`: CSV yükleme ve analiz yardımcıları, türleri ve doğrulamaları.
- `src/pages/`: DataLens AI ekranları ve korunan Sakai demo sayfaları.
- `src/layout/`: menü, sidebar, tema ve responsive Sakai yerleşimi.
- `src/styles/`, `public/layout/`, `public/themes/`: Sakai stilleri ve tema varlıkları.
- `src/demo/`, `public/demo/`: şablon örnekleri; gerçek DataLens AI verisi değildir.
- `tests/`: Node testleri, `tests/browser/` Chrome betikleri, `tests/http/` gerçek HTTP kontrolü.

Routing React Router ile yapılır. Next.js Link/navigation ve App Router bağımlılıkları
taşınmadı. Tema ve SCSS yapısı Sakai kökenlidir; özel bir tasarım sistemi eklenmedi.

## Sürümler

React / React DOM 19.3.1; Vite 8.3.8; TypeScript 7.0.2; PrimeReact 10.9.9;
React Router DOM 7.18.5; Chart.js 4.6.1; PrimeFlex 3.3.1; PrimeIcons 7.0.0;
Sass 1.108.2. Tam bağımlılık listesi `package.json` ve `package-lock.json` içindedir.
Paket yükseltmeleri Sakai bileşen/tema uyumluluğu ayrıca değerlendirilerek yapılmalıdır.

## Test ve build

Frontend klasöründe:

```powershell
npm test
npm run build
npm run preview
```

Son kontrol: **187/187 test başarılı**. Build TypeScript kontrolü ve Vite üretim
derlemesini çalıştırır, `dist/` üretir. Preview http://localhost:4173 üzerindedir.
Mevcut API CORS yalnızca 5173'e izin verir; preview API erişimi için ayrıca origin
değerlendirmesi gerekir. Statik hosting'de React Router yolları `index.html`'e
yönlendirilmelidir. Bu aşamada yayın yapılmadı.

Yerel API çalışırken, veritabanına yazmayan sentetik HTTP kontrolü:

```powershell
node tests/http/threshold-contract.mjs http://localhost:5108
```

Chrome betikleri için API ve Vite'ın yanında yalnızca teste ait bir Chrome oturumu,
`--remote-debugging-port=0` ve proje içindeki `.setup/system-review-chrome` profil
yolu gerekir. Profilde `DevToolsActivePort` oluşturulduktan sonra:

```powershell
node tests/browser/system-review.mjs
```

Bu birleşik kontrol yalnızca size ait test Chrome'unda kullanılmalıdır: başarılı
tamamlandığında o tarayıcıyı kapatır. Geçerli upload yanıtı taklit edilir; gerçek
SQL INSERT yapmaz. Analizler gerçek API'ye sentetik veri gönderir. ADIM 31.3'te
71 akış kontrolü ve ayrıca ikon/tema/mobil kontrolleri geçti. Yerel rapor/profil dosyaları
`.setup/` altında Git dışında kalır.

## Sakai kaynağı ve lisanslar

- Kaynak: [primefaces/sakai-react](https://github.com/primefaces/sakai-react).
- Kullanılan commit: `cef0db541432b7fad962a72e7ee2fbbb187500dd`.
- Kaynak kaydı: [SAKAI-SOURCE.json](SAKAI-SOURCE.json).
- Sakai MIT telif bildirimi: [LICENSE-SAKAI.md](LICENSE-SAKAI.md).
- Kurulu PrimeReact ve PrimeFlex MIT bildirimleri korunmuştur.
- **PrimeIcons 7.0.0 MIT**: ADIM 31.3'te npm tarball bütünlüğü, resmî tag lisansı,
  sınıf kapsamı, audit ve Chrome kontrolleriyle 8.0.2'den geçildi. Tam metin
  `public/third-party-notices/PrimeIcons-7.0.0-MIT.txt` içinde olup build'e kopyalanır.
  Bütün frontend varlıklarının aynı lisansa sahip olduğu varsayılmaz.
- [126 font için tam OFL/Apache/telif bildirimleri](../docs/licenses/README.md)
  `public/third-party-notices/fonts/` altında bulunur ve build'e aynen taşınır.
- [Tam runtime lisans paketi](public/third-party-notices/frontend-runtime-LICENSES.txt)
  ve mevcut font/PrimeIcons bildirimleri build'e aynen kopyalanır.
- [Güncel görsel kararları](../docs/STEP36-IMAGE-DECISIONS.csv) ve
  [yayın düzeltmeleri](../docs/STEP36-1-RELEASE-FIXES.md) önceki somut görsel/bildirim
  konularının çözümünü belgeler; eski raporlar tarihsel kayıttır.
- DataLens AI'nin özgün kodları [kök MIT lisansı](../LICENSE) kapsamındadır;
  üçüncü tarafların kendi lisansları ve telif bildirimleri değişmez.

Yedi demo rota G01–G03'te kontrollü kaldırılmıştır. Kalan UI Kit, login, CRUD,
landing ve diğer şablon demoları gerçek hesap,
kimlik doğrulama veya DataLens AI CRUD özelliği değildir. Kullanılmayan varlıklar,
tema ve yönlendirme bağımlılıkları kontrol edilmeden silinmemelidir.

[Gerçek E2E raporu](../docs/STEP37-E2E-RESULTS.md) ve
[son health düzeltmesi](../docs/STEP37-1-HEALTH-FIX.md), yukarıdaki eski mock içeren
tarayıcı betiğinden ayrı doğrulamadır. Son teknik kontrolde frontend 187/187,
backend 267/267 (toplam 454/454), iki build ve gerçek backend dashboard kontrolleri
başarılıdır; bu dokümantasyon aşamasında testler yeniden çalıştırılmış sayılmaz.
