# ADIM 31 — GitHub portföy hazırlığı

> **ADIM 31.4:** 126 fontun tam lisans/telif bildirimi ve dağıtım kopyaları
> tamamlandı; [font rehberi](licenses/README.md) ve
> [görsel hakları raporu](IMAGE-LICENSE-REVIEW.md) günceldir. Eski font açık
> maddesi tarihsel kayıttır; görsellerin ayrı izin zinciri ve proje lisansı kararı açık kalır.

> **ADIM 31.3 güncel durum:** PrimeIcons 8.0.2'den doğrulanmış MIT 7.0.0'a
> geçiş tamamlandı; diğer paketler ve ekran kodları korundu. Frontend 187/187,
> backend 260/260 test, iki build, npm audit 0 açık ve Chrome kontrolleri başarılı.
> Aşağıdaki eski PrimeIcons açık maddesi tarihsel kayıttır. Güncel sonuç
> [lisans raporunda](THIRD-PARTY-NOTICES.md); font ve görsel izin işleri açık kalır.

> ADIM 31.1 ek incelemesi: [güncel lisans raporu](THIRD-PARTY-NOTICES.md) ve
> [dosya bazlı varlık değerlendirmesi](ASSET-REVIEW.md) hazırlandı. Aşağıdaki 537
> aday dosya/test sayıları ADIM 31'in tarihsel durumudur; yeni envanter dokümanları
> aday listeyi artırır. Bu turda Git add/dry-run/commit/push çalıştırılmadı.

22 Kasım 2026 tarihli yerel inceleme. [Ana README](../README.md) kurulum ve özellik
rehberidir; bu dosya depo hazırlığını ve açık yayın maddelerini kaydeder.

## Git durumu ve dosya kapsamı

Başlangıçta kök Git deposu bulunmadı; proje kökünde `git init` yapıldı. Henüz
commit, gerçek staging, remote, push veya GitHub deposu oluşturulmadı. Kaynaklar
untracked durumundadır. `git status`, ignore sorguları ve `git add --dry-run --all`
ile aday dosyalar incelendi. Dry-run dosyaları staging'e eklemez.

Son dry-run **537 dosya** gösterdi: backend 36, backend testleri 9, frontend 479,
dört sentetik CSV ve kalan solution/manifest/README/ignore/lisans dokümanları.
Staging alanında **0 dosya**, remote listesinde **0 kayıt** var. Paylaşılacak metin
dosyalarında taranan yerel kimlik/token/özel anahtar/parola kalıplarında bulgu yok;
19 ignore örneği ve 19 yerel Markdown bağlantısı kontrolü geçti. README'lerdeki
13 PowerShell kod bloğu çalıştırılmadan sözdizimi açısından doğrulandı.

| Paylaşılacak | Paylaşılmayacak |
|---|---|
| Solution, C# kaynak ve testleri, mevcut migration kaynakları | bin/obj, TestResults, coverage, loglar |
| React/TypeScript kaynakları, frontend test betikleri | node_modules, dist, Vite önbelleği |
| package.json, package-lock.json, yerel dotnet tool manifesti | Gerçek .env dosyaları ve yerel appsettings |
| Güvenli `.env.example` ve Development appsettings örneği | `.local/`, `.setup/`, tarayıcı profilleri ve test raporları |
| Dört sentetik Dataset CSV dosyası | Diğer Dataset dosyaları, DB dosyaları/yedekler, özel anahtarlar |
| README, kaynak kayıtları ve üçüncü taraf lisans bildirimleri | Multipart geçici dosyaları ve kullanıcı yapılandırması |

Git dry-run için sandbox index.lock erişimi ve kullanıcı sahiplik farkı nedeniyle
yalnızca kontrol komutunda, yalnızca bu proje yoluna özel `safe.directory` değeri
kullanıldı. Global Git güvenlik ayarı değiştirilmedi; wildcard güven istisnası eklenmedi.

## Güvenlik ve küçük düzenlemeler

- Gerçek Development ayarı ve gerçek frontend ortam dosyaları ignore edildiği doğrulandı.
- Paylaşılacak metinlerde yerel makine/kullanıcı yolu, özel anahtar, yaygın token ve
  parola kalıpları arandı. Gerçek bağlantı bilgisi rapora kopyalanmadı.
- Örnek SQL bağlantısındaki sunucu/veritabanı değerleri açık yer tutuculara çevrildi.
- Ignore kurallarına `.pem` özel anahtar/sertifika dosyaları eklendi.
- Sakai `public/demo/data/mail.json` dosyasındaki 26 e-posta, teslim edilebilir adres
  görünümü taşımaması için `demoN@example.invalid` biçimine getirildi; diğer veri
  alanları, yollar ve demo sayfaları korundu. Bu dosyaya kaynakta doğrudan başvuru bulunmadı.
- Örnek adlar/fotoğraflar Sakai demo varlığıdır; gerçek kullanıcı/analiz verisi değildir.
  Bunların kaynak ve yeniden dağıtım incelemesi yayın öncesi açık kalmıştır.
- Kaynak taraması örüntü tabanlıdır; bilinmeyen gizli bilgi biçimlerini veya görsel
  içerikteki kişisel verileri kesin olarak dışlayan tam bir güvenlik denetimi değildir.

## Sakai demo envanteri

Altı gerçek DataLens AI rotası dışında **30 şablon/yardımcı rota** korunmuştur:

```text
/auth/access                 /auth/error                 /auth/login
/blocks                      /documentation              /landing
/pages/crud                  /pages/empty                /pages/notfound
/pages/timeline              /utilities/icons
/uikit/button                /uikit/charts               /uikit/file
/uikit/floatlabel            /uikit/formlayout           /uikit/input
/uikit/invalidstate          /uikit/list                 /uikit/media
/uikit/menu                  /uikit/menu/confirmation    /uikit/menu/payment
/uikit/menu/seat             /uikit/message              /uikit/misc
/uikit/overlay               /uikit/panel                /uikit/table
/uikit/tree
```

Sidebar grupları: UI Components, Prime Blocks, Utilities, Pages, Hierarchy,
Get Started. PrimeBlocks tanıtım görseli ve dış bağlantılar da mevcuttur. Login ve
CRUD örnekleri gerçek hesap/veritabanı yönetimi sağlamaz. Ana dashboard DataLens AI
içeriğidir; satış KPI'ları ana sayfada bulunmaz.

| Varlık | Envanter | Bağımlılık / öneri |
|---|---|---|
| `src/demo/` | 7 örnek veri servisi + BlockViewer bileşeni | UI Kit/örnek sayfalar kullanır; topluca silinmemeli. |
| `public/demo/` | 122 dosya, yaklaşık 5,6 MB | JSON, görseller ve demo verileri; çoğu UI Kit/CRUD/medya sayfalarına bağlı. |
| `public/layout/` | 48 dosya, yaklaşık 0,5 MB | Logo/banner, ikon/görseller; layout referansları kontrol edilmeli. |
| `public/themes/` | 56 tema klasörü, 182 dosya, yaklaşık 29,1 MB | Tema paneli dinamik yükler; kullanılmayan varsayılıp silinmemeli. |
| `src/styles/demo/` | Demo stilleri, bayrak sprite'ı | Demo ve ortak stil importları ayrı incelenmeli. |

Potansiyel temizlik adayları: mail/chat/tasks/members/scheduleevents JSON örnekleri,
kullanılmayan ürün/müşteri varyantları, tanıtım görselleri ve gereksiz tema seçenekleri.
Statik aramada başvuru görülmemesi dinamik kullanım olmadığının garantisi değildir.
Bu aşamada hiçbir demo sayfası, rota veya görsel silinmedi.

Önerilen ayrı çalışma: önce demo menülerini ürün menüsünden ayırmak, ardından route,
lazy import, veri servisi, CSS ve varlık grafiğini birlikte inceleyip hedefli kaldırmak.
`App.tsx` menü alt rotalarını ve notfound bileşenini doğrudan aradığından rastgele
sayfa silmek uygulamanın açılmasını bozabilir. Sonrasında tema/mobil/tarayıcı testleri gerekir.

## README ve doğrulama

Kök README özellik, mimari, kurulum, SQL yapılandırması, mevcut migration'ın güvenli
uygulanması, yedi API endpoint'i, altı ekran, test, MAD/PCA sınırlılıkları, güvenlik,
ekran görüntüsü yer tutucuları ve gelecek önerilerini içerir. Frontend README,
kurulum ve teknik kullanım rehberi olarak sadeleştirildi. Tarihsel adım günlükleri
portföy giriş sayfasından çıkarıldı; yerel yedekleri ignore edilen `.local/` altında tutulur.

| Kontrol | Sonuç |
|---|---|
| Frontend `npm test` | **187/187 başarılı** |
| Frontend `npm run build` | Başarılı; Vite plugin süre bildirimi derlemeyi engellemiyor |
| Backend `dotnet test` | **260/260 başarılı** |
| Backend `dotnet build` | Başarılı, **0 hata / 0 uyarı** |
| Markdown yerel bağlantıları | Var olan dosyalara yönelir; sahte ekran görüntüsü linki yok |
| Paket/migration değişikliği | Yok |
| SQL Server işlemi | Yok; otomatik testler gerçek SQL Server'a yazmaz |
| Çalışan süreçler | Kullanıcı süreçleri kapatılmadı; API/Vite/Chrome başlatılmadı |

Build/test çıktıları `.local/step31-*` ve frontend `.setup/step31-*` altında ignore edilir.
Dokümanlardaki migration/kurulum komutları okunarak denetlendi; bu aşamada çalıştırılmadı.
Yeni canlı npm/NuGet güvenlik taraması veya gerçek tarayıcı turu yapılmadı; önceki
ADIM 30 güvenlik sonucu bu tarih için yeniden taranmış sonuç olarak sunulmaz.

## Açık maddeler ve yayın kararı

1. **Yüksek öncelik:** PrimeIcons 8.0.2'nin koşullu lisansını kullanım/dağıtım
   açısından netleştirmek; gerekirse onayla uygun alternatif/sürümü değerlendirmek.
2. **Yüksek öncelik:** Dağıtılan fontların sürüm/kaynak ve telif/lisans metinlerini,
   demo fotoğraflarının yeniden dağıtım şartlarını tamamlamak.
3. **Onay bekliyor:** Özgün proje kodu için MIT tercihi ve telif sahibi; kök LICENSE oluşturulmadı.
4. **Orta öncelik:** Demo ekran/varlıklarını kontrollü sadeleştirmek.
5. **Düşük öncelik:** Sentetik verili temiz ekran görüntüleri eklemek; CI hazırlamak.

Kaynak ve dokümantasyon düzenlendi; lisans/varlık maddeleri nedeniyle **henüz koşulsuz
yayına hazır kabul edilmez**. [Üçüncü taraf incelemesi](THIRD-PARTY-NOTICES.md).
İlk gerçek staging, commit ve GitHub push işlemi kullanıcı onayından sonra ayrı yapılmalıdır.

## ADIM 31.1 sonucu

- 115 npm lock kaydı / 53 kurulu paket; 16 doğrudan frontend ve 10 doğrudan NuGet
  referansı incelendi. Sürüm uyuşmazlığı bulunmadı; her paket MIT değildir.
- PrimeIcons 8.0.2'nin kurulu özel lisansı doğrulandı. Ticari olmayan portföy
  uygunluğu, GitHub üzerinden kütüphane yeniden dağıtımı için kesin izin sayılmadı.
- 716 dosyalık varlık envanteri ve ayrı temizlik aday listesi oluşturuldu.
- 126 tema fontu kurulu PrimeReact dosyalarıyla SHA-256 eşleşti; name tabloları
  OFL Inter/Lato/Poppins ve Apache-2.0 eski Roboto lisanslarını gösterdi.
- Fontların tam lisans/telif metinlerini dağıtıma taşıma ve demo görsellerinin
  izin zinciri açık kalmıştır. Ayrı raporda her öneri yerel/resmî kanıta bağlandı.
- Frontend/backend kaynakları, paketler, varlıklar ve Git staging durumu değiştirilmedi.
  Kök LICENSE oluşturulmadı. Sadece dokümantasyon değiştiği için test/build tekrar
  çalıştırılmadı; önceki 187/260 test sonuçları yeni çalışma gibi sunulmadı.
- GitHub paylaşımı öncesi lisans/varlık kararları ve özgün kod için MIT onayı bekleniyor.
