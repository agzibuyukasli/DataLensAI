# ADIM 37 — Gerçek backend ve SQL Server uçtan uca sonuçları

> **Güncel teknik sonuç — ADIM 37.1, 29 Kasım 2026: READY.**
> Database health sabiti mevcut EF bağlantısının Database özelliğiyle
> değiştirildi. Gerçek DataLensAI_E2E_Test yanıtı ve kaydın korunması doğrulandı.
> Güncel testler backend 267/267, frontend 187/187; iki build ve dört gerçek
> dashboard görünümü başarılı. [Düzeltme raporu](STEP37-1-HEALTH-FIX.md) esas alınır.
> Aşağıdaki ADIM 37 bulguları **tarihsel E2E kaydıdır**: health sorununun açık
> olduğu/CONDITIONAL READY ifadeleri o aşamayı anlatır; güncel açık engel değildir.
> GitHub paylaşımı ve özgün proje lisansı ayrıca kullanıcı onayı bekler.


**ADIM 37 tarihsel sonucu: 27 Kasım 2026 — CONDITIONAL READY; ADIM 37.1 güncel sonucu yukarıdadır.**

Gerçek React → ASP.NET Core → SQL Server yükleme akışı ve dört analiz
özelliği doğrulandı. Mock/interception kullanılmadı. Bir mevcut uygulama
tutarsızlığı bulundu: database health JSON'unda veritabanı adı sabit yazılmış.
Gerçek bağlantı test veritabanıdır; hata yalnız bildirilen ad alanındadır.
Kaynak düzeltmesi otomatik yapılmadı. Koşul artık yapılmamış E2E değil,
bu yanlış health bildiriminin ayrı onayla giderilmesidir.

## 1. Kullanılan ortam ve güvenlik sınırı

- Mevcut yerel SQL Server Express instance kimliği SQL Server tarafından
  doğrulandı. Yalnız **DataLensAI_E2E_Test** hedeflendi; Windows Authentication.
- İlk sorgu yalnız master kataloğunda bu test adının varlığını kontrol etti:
  **yoktu**. Oluşturma komutu yeniden varlık kontrolü yaptı; aynı isim daha
  önce var olsaydı işlemi durduracak şekilde hazırlandı.
- Kaynak veritabanına bağlantı/sorgu gönderilmedi. Yönetim sorguları yalnız
  master veya test DB üzerindeydi; DB_NAME() ve sunucu kimliği doğrulandı.
- API mevcut **Development/http** profiliyle `http://localhost:5108`,
  frontend mevcut npm dev komutuyla `http://localhost:5173` üzerinde çalıştı.
- DefaultConnection yalnız test süreçlerinin ortamında override edildi;
  kalıcı appsettings/.env değiştirilmedi, bağlantı dizesi/parola dosyaya yazılmadı.
- SQL oturum kaydı `DataLensAI_STEP37_E2E` uygulama adı için
  `DataLensAI_E2E_Test` gösterdi. Yanlış health etiketi gerçek hedef
  kanıtı olarak kullanılmadı.

## 2. Migration ve test şeması

Mevcut yerel önbellekteki EF CLI **10.0.14** kullanıldı; yeni paket/tool
kurulmadı. Migration öncesinde canlı bağlantıda sunucu ve DB_NAME() kontrol
edildi, hedef kesin test DB olmadan update çalıştırılmayacak koruma uygulandı.

**`20261107113259_InitialCreate` başarıyla uygulandı.** Yeni migration
oluşturulmadı. Son şema yalnız dbo.Datasets ve dbo.__EFMigrationsHistory içerir.
Datasets alanları: Id int identity/PK; FileName nvarchar(255) zorunlu;
RowCount ve ColumnCount int; UploadedAt datetime2; Status nvarchar(30) zorunlu.
SQL max_length alanındaki 510/60 değerleri Unicode byte uzunluklarıdır.
Varsayılanlar mevcut migration ile 0, 0, SYSUTCDATETIME() ve Uploaded.
Başlangıç metadata sayısı **0**, son sayı **1**.

Test sonunda veritabanı ve tek sentetik metadata kaydı **korundu**.
Otomatik silme, veri sıfırlama, global SQL ayarı değişikliği veya ana DB
işlemi yapılmadı.

## 3. Sentetik veriler ve bağımsız beklenen sonuçlar

İlk 15 sentetik dosya ve `.local/step37-e2e/expected.json` ilk işlevsel testten
önce oluşturuldu. Ek pca-origin.csv ve kendi matematiksel beklentisi de o
senaryonun ilk isteğinden önce hazırlandı. Tüm CSV'ler `.local/step37-e2e/fixtures/`
altındadır; gerçek kişi veya kullanıcı verisi yoktur.

| Akış | Önceden belirlenen beklenti | Gerçek sonuç |
|---|---|---|
| Yükleme | 3 satır, 2 sütun, Uploaded | HTTP 201; test SQL metadata'sı aynı |
| Veri kalitesi | 4 satır × 3 sütun = 12 hücre; 3 eksik = %25; 1 tekrar; A/B/C eksikleri 0/2/1 | Tam eşleşti; virgül ve noktalı virgül |
| İstatistik | Numeric: 2,4,6,8 → mean=median=5, min=2, max=8, population SD=√5 | 2.2360679775…; toleransla eşleşti |
| İstatistik türleri | Numeric/Single numeric; Text/Mixed text; Empty empty | Eşleşti; boş sütunda null istatistik ve reason |
| Tek değer | Single: tek 10, 3 eksik; SD=0 | Eşleşti |
| MAD | 1…10,100 + 1 eksik → medyan 6, MAD 3, eşik 3.5 | Tek aday CSV kaydı 12; skor 0.6745×94/3=21.1348333333… |
| MAD=0 | dokuz 10 ve bir 100 → medyan 10, MAD 0 | CSV kaydı 11 aday; tüm skorlar/eşik null; uyarı görünür |
| PCA yeterlilik | 65 satır; 63 complete, 2 eksik; sabit Constant dışlanır; X/Y, rank=1, minimum=50 | Tam eşleşti |
| PCA geometri | Ana doğruya dik iki kaydın residual skoru ana gruptan yüksek; kesin skor/aday satır önceden varsayılmaz | Özellik sağlandı; gözlenen 2 aday, ana fixture'da 0 unscored |
| PCA sıfır merkez | Simetrik veri; geçersiz skor üretilirse null + değerlendirilmedi | Ek veride CSV kaydı 64 için 1 unscored; UI null/Değerlendirilmedi |
| PCA eşik | Sonlu skor için isAnomaly=(score > threshold); yüksek eşikte aday sayısı artmaz; aynı seed aynı skor | Sağlandı; 0.5 ve 1 ile UI; doğrudan 0/0.5/1 ve 5e-1/default |

PCA skorları olasılık diye yorumlanmadı. Aynı dosyayla eğitim/değerlendirme
keşifsel kaldı; bağımsız doğruluk veya evrensel 0.5 eşiği iddiası kurulmadı.

## 4. Gerçek HTTP, CORS ve hata testleri

GET /api/health → **200**, status ok. GET /api/health/database → **200**,
status connected; fakat database alanı yanlış sabit ismi gösterdi (bölüm 9).
POST için gerçek OPTIONS/CORS kontrolü izin verilen localhost:5173 origin'ini
kabul etti; untrusted örnek origin'e ACAO vermedi. Wildcard/credentials açılmadı.

Chrome'daki PCA multipart isteğinde `columnNames` ayrı alanlar,
`threshold=0.5` düz noktalı biçimde ağ kaydında doğrulandı ve 200 alındı.
Chrome multipart gövdesini ilk event'te vermediğinde Network.getRequestPostData
ile yalnız metin parametreleri çıkarıldı; ham CSV gövdesi loglanmadı.

Doğrudan gerçek HTTP ek kontrolleri: **30 istek / 31 kontrol**, hepsi beklenen;
24 negatif durum ve 6 başarılı analiz isteği. Bunlar Chrome işlevsel akışlarının
yerine geçmez; gerçek arayüz testlerine ek doğrulamalardır.

| Senaryo | Endpoint | Gerçek HTTP | Değerlendirme |
|---|---|---:|---|
| upload invalid-header.csv | `/api/datasets/upload` | 400 | Beklenen |
| upload inconsistent.csv | `/api/datasets/upload` | 400 | Beklenen |
| upload empty.csv | `/api/datasets/upload` | 400 | Beklenen |
| upload invalid-utf8.csv | `/api/datasets/upload` | 400 | Beklenen |
| upload oversize.csv | `/api/datasets/upload` | 413 | Beklenen |
| quality invalid CSV | `/api/quality/analyze` | 400 | Beklenen |
| statistics invalid UTF8 | `/api/statistics/analyze` | 400 | Beklenen |
| MAD insufficient | `/api/anomalies/detect` | 400 | Beklenen |
| MAD absent column | `/api/anomalies/detect` | 400 | Beklenen |
| MAD text | `/api/anomalies/detect` | 400 | Beklenen |
| PCA one column | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA missing column | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA text column | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA constant leaves one | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA 49 records | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "-0.1" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "1.1" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "NaN" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "Infinity" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "0,5" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "invalid" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold "1e999" | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invalid threshold " " | `/api/anomalies/multivariate` | 400 | Beklenen |
| PCA invariant threshold 0.5 | `/api/anomalies/multivariate` | 200 | Beklenen |
| PCA invariant threshold 5e-1 | `/api/anomalies/multivariate` | 200 | Beklenen |
| PCA invariant threshold default | `/api/anomalies/multivariate` | 200 | Beklenen |
| PCA invariant threshold 0 | `/api/anomalies/multivariate` | 200 | Beklenen |
| PCA invariant threshold 1 | `/api/anomalies/multivariate` | 200 | Beklenen |
| PCA zero-origin undefined-score handling | `/api/anomalies/multivariate` | 200 | Beklenen |

UI'da 5 MB üzeri dosya seçimi POST göndermeden reddedildi; backend'e ayrıca
büyük gövde gönderilerek **413** doğrulandı. Boş dosya, yanlış başlık, tutarsız
sütun, UTF-8 hatası, metin/olmayan sütun, MAD yetersiz kayıt, PCA 49 kayıt,
sabit sütun ve hatalı eşikler güvenli biçimde reddedildi. Eksik threshold
alanı varsayılan 0.5; boş alan ise 400 verdi.

Tarayıcı kayıtlarında negatif denemelerin **5 beklenen POST 400**
yanıtı ve durdurulan API aşamasında **2 beklenen bağlantı hatası**
ayrı sınıflandırıldı. Bunlar beklenmeyen statik kaynak veya JS hatası değildir.
Ham HTTP kanıtları `.local/step37-e2e/browser-http.json` ve
`.local/step37-e2e/direct-http.json` içinde Git dışında tutuldu.

## 5. SQL metadata ve veri saklama doğrulaması

Gerçek Chrome upload'ı tek HTTP 201 üretti. Son SQL kaydı:

| Alan | Doğrulanan değer |
|---|---|
| Id | 1 |
| FileName | `valid.csv` |
| RowCount / ColumnCount | 3 / 2 |
| UploadedAt | `2026-11-27T12:56:03.8548543Z` (UTC; SQL datetime2 değeri birebir eşleşti) |
| Status | `Uploaded` |

Geçersiz yüklemeler ve analizlerden sonra kayıt sayısı **1** kaldı. SQL'de
yalnız altı metadata kolonu ve migration history tablosu var; CSV hücreleri veya
analiz sonuçları için tablo/kolon eklenmedi. Analizler DbContext kullanmıyor;
gerçek sayım da gereksiz metadata yazılmadığını doğruladı.

API'nin `DataLensAI.Api/.upload-temp` klasörü sonunda **boş**. Geçici
multipart buffer disposal ve metadata-only kaynak kodu davranışı mevcut tasarımla
uyumlu. Sentetik CSV, HTTP JSON, Chrome cache ve ekran görüntüleri yalnız test
kanıtı olarak .local altında bilerek tutuldu; API'nin kalıcı dosya saklaması
olarak sunulmadı. CSV ham içeriği sunucu loglarına yazılmadı.

## 6. Gerçek Chrome, regresyon ve süreç kesintisi

- Altı temel ekran × iki tema × masaüstü/mobil: **24/24 başarılı**.
- Altı sidebar bağlantısı; 320 px açık/koyu; özgün logo ve favicon;
  PrimeReact footer atfı; ikon/font/tema önizlemeleri; Table bayrak sprite'ı
  ve Media/Overlay görselleri başarılı.
- G01–G03'te kaldırılan yedi rota NotFound içeriğiyle doğrulandı; SPA 200
  tek başına rota kanıtı sayılmadı. IMG01 ve BR01–BR04 kaynak hash'leri korundu.
- Gerçek işlevsel Chrome akışında **17 senaryo** başarılı; ek unscored UI
  kontrolü de başarılı. Dosya/sütun/eşik değişiminde eski sonuçlar temizlendi.
- Yalnız bu aşamada başlatılmış API geçici durduruldu. Dashboard hata kartı ve
  kalite analizinde anlaşılır ağ hatası gösterildi, eski sonuç gösterilmedi.
  Aynı geçici test bağlantısıyla yeniden başlatılınca gerçek health ve kalite
  analizi tekrar başarılı oldu: **2 kesinti + 2 toparlanma kontrolü**.
- Başarılı son tarayıcı aşamalarında **0 JS istisnası, 0 console.error,
  0 beklenmeyen kaynak HTTP hatası, 0 beklenmeyen kaynak isteği hatası**.
  Beklenen API 400/413 ve ERR_CONNECTION_REFUSED ayrı tutuldu.
- Chrome, API ve Vite test süreçlerinden yalnız bu aşamada başlatılanlar
  kapatıldı. Başka kullanıcı süreci sonlandırılmadı. Test DB silinmedi.

İlk yerel ölçüm scriptinde CDP multipart erişimi, PCA DOM seçicisi, kontrollü
InputNumber klavye olayı ve senkron MultiSelect seçimi için düzeneğe özgü
uyarlamalar gerekti. Kaynak kodu değiştirilmedi; bunlar uygulama hatası sayılmadı.
Başarılı upload tekrarlanmadı; PCA alt akışı yeniden çalıştırıldı. Nihai
sonuçlar başarılı flow-results/regression-results JSON'larına dayanır;
ilk düzeneğin hata dosyaları yerel tarihsel kanıt olarak kalır.

## 7. Otomatik testler, build ve lisanslar

| Kontrol | Bu aşamada yeniden çalıştırılan sonuç |
|---|---|
| Frontend testleri | **187/187**, 0 fail / 0 skipped |
| Backend testleri | **260/260**, 0 fail / 0 skipped |
| Frontend production build | **Başarılı**, 4.08 saniye; aşağıdaki düşük öncelikli timing uyarısı |
| Backend solution build --no-restore | **Başarılı**, 0 uyarı / 0 hata |
| Production lisans kontrolü | 25 tam metin kaydı + 126 font; source/public/dist hash eşleşmesi başarılı |

Backend testleri önceden incelendi: UploadApiFactory AppDbContext yerine
RecordingDbContext kullanır; SaveChangesAsync bellek kuyruğuna yazar ve SQL
provider kaydetmesini çağırmaz. Analiz testleri DB çözümünü de reddedebilir.
Test kaynaklarında database health, CanConnect/OpenConnection/Migrate/EnsureCreated
çağrısı bulunmadı. Bu testler gerçek veya ana DB'ye bağlanmadı; gerçek test
SQL bağlantıları yukarıdaki E2E işlemlerinden ayrıdır. Yeni test framework/paket
kurulmadı. Backend TRX `.local/step37-e2e/test-results/backend.trx` altındadır.

Npm/NuGet vulnerability audit bu aşamada yeniden yapılmadı; paket/lockfile
değişmedi. ADIM 36'nın sıfır bilinen açık sonucu tarihsel referanstır.

## 8. Git dışlama, gizlilik ve hash kontrolü

**587 mevcut yayın adayı kaynak dosya ve 2 yerel yapılandırma hash'i değişmedi.**
Tek yeni kaynak adayı bu sonuç raporudur: toplam **588**, staged **0**.
.local/step37-e2e CSV'leri, yedek/manifest, Chrome profili, HTTP/TRX logları ve
ekran görüntüleri Git dışında; kalıcı config ve sırlar rapora kopyalanmadı.
Yenilenen taramada credential bulgusu ve uygunsuz aday yolu **0**;
**14/14** temsili ignore kontrolü ve gerçek test varlıklarının ignore kontrolü
başarılı. Gerekli upstream telif/iletişim kayıtları sır sayılarak kaldırılmadı.
Git add/commit/remote/push, yeni proje LICENSE'ı veya kaynak düzeltmesi yoktur.

## 9. Tespit edilen uygulama sorunları

| Derece | Bulgular | Etki / öneri |
|---|---|---|
| Orta | `DataLensAI.Api/Controllers/DatabaseHealthController.cs:26` başarılı yanıtta veritabanı adını sabit döndürüyor | Test DB bağlantısı connected olduğu hâlde JSON main DB adını gösterir. Yanlış tanılama. Ayrı onayla gerçek yapılandırılmış hedefin güvenli DB adıyla tutarlı yanıt vermesi önerilir; connection string gösterilmemeli. |
| Düşük | Frontend build'de PLUGIN_TIMINGS uyarısı | Build başarılı; paralel test/build sırasında prepare-out-dir zamanlaması baskın. İşlevsel başarısızlık veya paket açığı değildir. |

Kritik veri kaybı, ana DB erişimi, yanlış metadata, algoritma hesabı veya
beklenmeyen JS/kaynak hatası tespit edilmedi. Health etiketi sorunu önce kullanıcıya
bildirildi ve otomatik düzeltilmedi. Gerçek bağlantının test DB olduğu SQL
oturum kimliğiyle ayrıca kanıtlandığı için hata ana DB erişimiyle karıştırılmadı.

## 10. Ekran görüntüleri ve yerel kanıt yolları

Bu yollar çalışma alanına göredir; .local Git'e eklenmez. Public raporda
yerel kullanıcı/host bilgisi veya bağlantı dizesi yayımlanmaz.

- `.local/step37-e2e/upload-success.png`
- `.local/step37-e2e/quality-success.png`
- `.local/step37-e2e/statistics-success.png`
- `.local/step37-e2e/mad-success.png`
- `.local/step37-e2e/pca-success.png`
- `.local/step37-e2e/pca-unscored-real.png`
- `.local/step37-e2e/real-dashboard-light-desktop.png`
- `.local/step37-e2e/real-dashboard-dark-desktop.png`
- `.local/step37-e2e/real-dashboard-light-mobile.png`
- `.local/step37-e2e/real-header-320-dark.png`
- `.local/step37-e2e/real-api-offline-dashboard.png`
- `.local/step37-e2e/real-api-offline-analysis.png`
- `.local/step37-e2e/real-api-recovered.png`

Diğer kanıtlar: `.local/step37-e2e/fixtures.json`, `.local/step37-e2e/expected.json`,
`.local/step37-e2e/schema-initial.json`, `.local/step37-e2e/schema.json`,
`.local/step37-e2e/metadata-final.json`, `.local/step37-e2e/sessions-final.json`,
`.local/step37-e2e/flow-results.json`, `.local/step37-e2e/http-results.json`,
`.local/step37-e2e/regression-results.json`, `.local/step37-e2e/outage-results.json`,
`.local/step37-e2e/recovery-results.json` ve `.local/step37-e2e/source-manifest.json`.

## 11. Nihai yayın önerisi ve kalan işlem

**CONDITIONAL READY.** Gerçek backend/SQL E2E artık tamamlandı; daha önce
bekleyen bu test yapılmış ve yukarıda bağımsız beklentilerle doğrulanmıştır.
Ancak health yanıtındaki yanlış database alanı düzeltilmediği için koşulsuz
READY önerilmiyor. En küçük sonraki iş, yalnız bu diagnostic yanıtının ayrı
onaylı düzeltmesi ve hedef/ad tutarlılığı için regresyon testidir.

Test veritabanı **DataLensAI_E2E_Test** ve **1 sentetik metadata kaydı**
korunur. Silme işlemi ayrı onay gerektirir. Yeni özellik veya ADIM 38
başlatılmadı. Sonraki işlem için kullanıcı onayı beklenir.
