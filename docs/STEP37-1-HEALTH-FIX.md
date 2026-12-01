# ADIM 37.1 — Database health yanıtının düzeltilmesi

**Tamamlanma: 29 Kasım 2026. Teknik yayın önerisi: READY.**

Gerçek backend/SQL E2E'nin ADIM 37'de bulduğu tek açık teknik tutarsızlık,
minimum controller değişikliğiyle giderildi. Bu aşamanın otomatik testleri,
gerçek test SQL kontrolü ve dört dashboard görünümü başarılı. GitHub paylaşımı
ve özgün proje lisansı seçimi ayrıca kullanıcı onayı bekler; READY push izni değildir.

## 1. Hatanın kök nedeni

DatabaseHealthController.Get, mevcut AppDbContext üzerinde CanConnectAsync()
sonucuna göre bağlantıyı doğru değerlendiriyordu; fakat başarılı anonim JSON
nesnesindeki database alanını `DataLensAI_DB` sabitiyle oluşturuyordu.
Bu nedenle bağlantı hedefi değiştiğinde kontrol doğru, bildirilen isim yanlıştı.
Bu endpoint için ayrı servis veya DTO yok; mevcut EF DbContext ve anonim JSON
kullanılıyor. Başka controller/endpoint'te benzer sabit veritabanı adı bulunmadı.
Örnek/dokümantasyon ve testlerdeki adlar aktif bağlantı hedefi kabul edilmedi.

Frontend'in `src/api/health.ts` istemcisi ve ApiConnectionStatus bileşeni
yalnız **GET /api/health** yanıtındaki status/application alanlarını kullanır.
Database health yanıtındaki database alanının frontend kaynak tüketicisi yok;
TypeScript/arayüz sözleşmesi değişikliği gerekmedi.

## 2. Değiştirilen kaynak dosyaları ve yedekler

- [DatabaseHealthController.cs](../DataLensAI.Api/Controllers/DatabaseHealthController.cs):
  başarılı JSON'un yalnız database değer ifadesi değişti.
- [DatabaseHealthTests.cs](../DataLensAI.Api.Tests/DatabaseHealthTests.cs): yeni,
  mevcut WebApplicationFactory/TestServer mimarisinde yedi regresyon testi.
- [ADIM 37 raporu](STEP37-E2E-RESULTS.md): tarihsel E2E kaydının başına güncel
  çözüm/READY referansı eklendi; eski sonuçlar bugünkü durum diye gösterilmedi.
- Bu yeni sonuç raporu eklendi. Frontend kaynak dosyası, paket, yapılandırma,
  migration, logo/font/lisans veya diğer endpoint değiştirilmedi.

Mevcut iki değiştirilecek dosya işlem öncesinde `.local/step37-1/backup/` altına
ayrı byte kopyalarıyla alındı; SHA-256 eşleşmesi doğrulandı:

| Önceden yedeklenen dosya | Başlangıç SHA-256 |
|---|---|
| `DataLensAI.Api/Controllers/DatabaseHealthController.cs` | `7e48cc47273aefd5add6089295d47f1916e9a9e54a42226c6794b0df2a11a94d` |
| `docs/STEP37-E2E-RESULTS.md` | `f81de16807c56c439098e6d3d032f2c9c19cec55ba3929c6d5dd2d765d37b161` |

`.local/step37-1/manifest.json` iki yeni dosyayı da geri alma kapsamına kaydeder.
Geri alma gerekmedi. Gerekirse yalnız bu iki mevcut dosya ve iki yeni dosya,
son durum hash'leri kontrol edilerek geri alınabilir; önceki aşamalar veya
kullanıcının sonradan yaptığı değişiklikler üzerine yazılmaz.

## 3. Önceki ve sonraki endpoint davranışı

Başarılı CanConnectAsync() sonrasında aynı EF bağlantısı
`dbContext.Database.GetDbConnection().Database` üzerinden okunuyor.
Yeni SqlConnection, Open/Close/Dispose, ChangeDatabase veya ek SQL komutu yok.
Mevcut CanConnectAsync() SQL sağlayıcısının bağlantı/SELECT 1 kontrolü aynen
kalır; isim okumak için ayrıca sorgu gönderilmez. Bağlantı sahipliği ve
yaşam döngüsü EF Core/DbContext'te kalır.

| Durum | Önce | Sonra |
|---|---|---|
| Test DB bağlantısı başarılı | 200; status connected; database yanlış sabit ad | 200; status connected; database DataLensAI_E2E_Test |
| Bağlantı kontrolü false | 503; yalnız status unavailable | Aynı |
| Bağlantı/isim erişimi istisnası | Ayrıntı server logunda; 503 generic yanıt | Aynı |
| Production/Staging | 404; kontrol çalışmaz | Aynı |

Başarılı JSON hâlâ yalnız **status** ve **database** alanlarını içerir.
Bağlantı dizesi, parola, kullanıcı adı veya sunucu adresi eklenmedi.
Veritabanı adı production'da iç yapı bilgisi açığa çıkarabilir; mevcut
Development guard'ı korundu ve Production/Staging'de 404 / sıfır connectivity
çağrısı test edildi. Daha geniş erişim/sözleşme/auth değişikliği yapılmadı.

## 4. Eklenen regresyon testleri

Yeni dosyada **7 test**:

1. DataLensAI_E2E_Test adı başarılı yanıtta mevcut connection.Database'ten gelir.
2. Another_Test_DB aynı şekilde raporlanır; eski sabit dönmez.
3. Tenant_Test_02 aynı şekilde raporlanır; eski sabit dönmez.
4. CanConnect false → 503, tek status alanı, DB adı/hassas bilgi yok.
5. Connectivity istisnası → 503; özel hata ve bağlantı bilgileri istemciye sızmaz.
6. Production → 404; bağlantı kontrolü çağrılmaz, isim açığa çıkmaz.
7. Staging → aynı güvenli davranış.

Test double'ın ConnectionString'inde bilerek farklı bir **sahte** catalog ve
PRIVATE_ kullanıcı/parola/server işaretleri vardır. Beklenti string parse etmek
değil connection.Database değerini okumaktır; başarılı JSON alan sayısı da tam
iki olarak doğrulanır. False/exception yanıtta tek status alanı beklenir.

Gerçek HTTP pipeline'ı ve controller kullanılır; yalnız EF IDatabaseCreator
connectivity hizmeti ve DbConnection test double ile değiştirilir. SQL Open,
OpenAsync, CreateDbCommand girişimleri hata verir; open/command sayacı **0**,
bağlantı Closed ve controller tarafından dispose edilmemiş olmalıdır. Şema
oluşturma/silme test double metotları da desteklenmez. **Otomatik regresyon
testleri herhangi bir gerçek SQL veritabanına bağlanmadı.** Mevcut diğer testlerin
RecordingDbContext/DB erişimini reddeden altyapısı korunmuştur.

## 5. Güncel otomatik test sayıları

| Komut/kapsam | Bu aşamada alınan sonuç |
|---|---|
| Yalnız DatabaseHealthTests | **7/7**, 0 fail / 0 skipped |
| Tüm backend testleri | **267/267**, 0 fail / 0 skipped (önceki 260 + 7) |
| Tüm frontend testleri | **187/187**, 0 fail / 0 skipped |

Backend testleri --no-restore ile mevcut paketlerden çalıştı. TestServer
sonuçları aşağıdaki gerçek SQL/HTTP doğrulamasından ayrı tutuldu.
TRX'ler `.local/step37-1/test-results/` altındadır.

## 6. Build ve production lisans sonuçları

- Backend solution build --no-restore: **başarılı, 0 uyarı / 0 hata**.
- Frontend production build: **başarılı**, Vite 4.83 saniye. Plugin timing
  performans uyarısı işlevsel veya derleme hatası değildir; bağımlılık değiştirilmedi.
- **25** lisans metni eşleme kaydı ve **126** font yeniden denetlendi:
  kaynak/public/dist hash'leri eşleşti. Sakai/PrimeReact/PrimeFlex/BSD,
  PrimeIcons ve font tam bildirimleri korunuyor.
- Yeni paket kurulmadı/güncellenmedi. Npm/NuGet advisory audit bu aşamada
  yeniden yapılmadı; önceki aşamanın sonucu yeni taramaymış gibi sunulmadı.

## 7. Gerçek SQL Server ve HTTP doğrulaması

Mevcut SQL Server Express hedefi bağlantı açılmadan önce allowlist ile kontrol
edildi. Yeni bağlantı ayarı yalnız **DataLensAI_E2E_Test** initial catalog'unu
kabul eder. Kalıcı appsettings/.env yerine API alt sürecinin geçici environment
override'ı kullanıldı. Gerçek SQL snapshot'ında sunucu ve DB_NAME() doğrulandı.
Ana veritabanına bağlantı veya sorgu gönderilmedi. Yeni DB, migration veya veri yok.

| Gerçek HTTP | Sonuç |
|---|---|
| GET /api/health | 200; status ok, application DataLens AI |
| GET /api/health/database | 200; status connected, **database DataLensAI_E2E_Test** |
| İzin verilen frontend origin | localhost:5173 ACAO korunuyor |

Chrome'da gerçek backend ile dashboard **4/4**: açık/koyu × masaüstü/mobil.
API bağlı kartı, logo/favicon, footer, sidebar'ın altı temel bağlantısı ve
taşma kontrolü başarılı. API interception/mock veya fixture response yok.
Beklenmeyen JS istisnası, console.error ve kaynak hatası **0**.

İlk ölçümün dört ekran kontrolü başarılıydı; toplu ağ assertion'ı React
StrictMode cleanup'ın kasıtlı iptal ettiği istekleri yanlışlıkla hata saydı.
Mevcut gerçek ağ kaydında dört tamamlanmış GET'in 200 olduğu, dört diğer
isteğin canceled/ERR_ABORTED olduğu doğrulanarak yalnız bu sınıflandırma
düzeltildi. Yanıt değiştirilmedi/simüle edilmedi. Gereksiz ikinci ekran görüntüsü
turu arka plan capture yavaşladığı için durduruldu; sonuç, aynı kaynakla
tamamlanmış ilk dört kontrol ve gerçek HTTP kanıtlarına dayanır.

Yerel ekran görüntüleri (Git dışında):
- `.local/step37-1/dashboard-light-desktop.png`
- `.local/step37-1/dashboard-dark-desktop.png`
- `.local/step37-1/dashboard-light-mobile.png`
- `.local/step37-1/dashboard-dark-mobile.png`

## 8. Test veritabanındaki kayıtların korunması

İşlem öncesi ve sonrası salt okunur SQL snapshot'ları **birebir aynı**:
tek kayıt Id=1, FileName=`valid.csv`,
RowCount=3, ColumnCount=2,
UploadedAt ve Status değişmedi. İki tablo, kolon tanımları ve migration history
de aynı. SQL kontrolleri yalnız SELECT, gerçek API kontrolleri yalnız GET idi.
Test DB/kayıtları silinmedi; insert/update/delete, şema veya migration işlemi yok.

API, Vite ve Chrome süreçlerinden yalnız bu aşamada başlatılanlar kapatıldı.
Kanıtlar `.local/step37-1/sql-before.json`, `.local/step37-1/sql-after.json`,
`.local/step37-1/health-http.json` ve `.local/step37-1/dashboard-results.json` altındadır.

## 9. Güncel Git ve güvenlik durumu

Başlangıçta **588** yayın adayı vardı. İki yeni dosyayla **590 aday**,
**0 staged**. Mevcut controller/rapor değişiklikleri sayıyı artırmaz.
Kapsam dışı **586 mevcut kaynak dosyası + 2 yerel yapılandırma** hash'i
değişmedi; iki byte yedeği ve SHA-256 doğrulandı. Silinen dosya yok.

Gizli bilgi taraması tekrarlandı; gerçek credential/bağlantı veya uygunsuz
aday bulgusu **0**. Testteki PRIVATE_ değerleri kasıtlı sahte fixture işaretleridir.
.local, yedekler, Chrome, log/TRX/ekran görüntüleri, bin/obj/dist/node_modules
ve yerel config'ler ignore ediliyor; örnek config'ler korunuyor. Bu pattern
taraması tüm olası sırların yokluğunun matematiksel garantisi değildir.
Git add/commit/remote/push yapılmadı; projenin kendi LICENSE dosyası oluşturulmadı.

## 10. Kalan somut yayın engelleri

**Bu denetim kapsamında açık somut teknik yayın engeli bulunmadı.** ADIM 37'nin
tek health isim tutarsızlığı düzeltildi. Önceki lisans/görsel çözümleri ve gerçek
E2E sonuçları korunuyor. README'nin tarihsel metinlerini sadeleştirme, portföy
görselleri ve proje lisansı seçimi ayrı kullanıcı kararlarıdır; yeni özellik veya
geniş refaktör yapılmadı. Development-only endpoint production'a açılmadı.

## 11. Nihai teknik yayın önerisi: READY

Doğru database adı gerçek test SQL bağlantısıyla doğrulandı; JSON sözleşmesi,
503/404 davranışı, hassas bilgi koruması ve bağlantı yaşam döngüsü korundu.
267 backend / 187 frontend testi, iki build ve gerçek dashboard kontrolleri
başarılı. Test DB ve mevcut kaydı korunuyor. Geri alma gerekmedi.

**Teknik öneri READY; GitHub paylaşımı ve özgün proje lisansı seçimi için ayrı
onay beklenir.** Commit/push veya ADIM 38 otomatik başlatılmadı.
