# ADIM 36 — GitHub öncesi nihai lisans, güvenlik ve dağıtım denetimi

> **Güncel sonuç — ADIM 36.1: CONDITIONAL READY (27 Kasım 2026).**
> İki tüketicisiz fotoğraf kaldırıldı; tam frontend production lisans seti
> eklendi ve kaynak/public/dist hash eşlemesi doğrulandı. Güncel envanter 140
> görsel, Git aday sayısı 587. Frontend 187/187, build ve Chrome 24+20 başarılı.
> Backend 260/260 bu rapordaki ADIM 36 referansıdır; 36.1'de tekrar çalıştırılmadı.
> Gerçek backend E2E hâlâ bekliyor. [Güncel çözüm raporu](STEP36-1-RELEASE-FIXES.md)
> ve [lisans eşlemesi](STEP36-1-LICENSE-MAP.csv) esas alınmalıdır.
> **Aşağıdaki ADIM 36 bulguları tarihsel denetim kaydıdır.** İki fotoğrafın
> mevcut olduğu, notice eksiği ve NOT READY ifadeleri ADIM 36 anını anlatır;
> ADIM 36.1 ile kapanan engellerin bugün hâlâ açık olduğu anlamına gelmez.


**ADIM 36 tarihsel kayıt: 27 Kasım 2026 — NOT READY; güncel ADIM 36.1 kararı yukarıdadır.**

Teknik doğrulamalar başarılı ve yayın adaylarında bilinen gizli bilgi bulunmadı.
Buna rağmen iki belirli fotoğrafın hak kaydı açık; ayrıca production dağıtımının
bazı lisans/telif bildirimleri eksik. Bu karar tüm görseller için ayrı lisans
belgesi zorunluluğu varsayımına dayanmıyor. Kanıt, engel ve isteğe bağlı iyileştirme
aşağıda ayrı tutulmuştur. Yeni özellik, paket/sürüm değişikliği veya otomatik
güvenlik düzeltmesi yapılmadı. Gerçek API/SQL testi tamamlanmış sayılmadı.

## 1. Tamamlanan işlemler

- Kullanıcının onayladığı altı eski marka varlığında statik/dinamik URL, import,
  CSS url(), JSON ve public yol tüketicileri tekrar tarandı; aktif tüketici yok.
- Yalnız bu altı dosya ayrı byte yedekleri ve SHA-256 manifestinden sonra kaldırıldı.
  G01–G03, IMG01 ve BR01–BR04 işlevsel değişiklikleri korundu.
- Frontend/backend tüm otomatik testleri ve iki build çalıştırıldı. Backend test
  altyapısı çalıştırmadan önce SQL açısından incelendi; gerçek SQL kullanılmadı.
- Npm ve NuGet güncel güvenlik sorguları paket yüklemeden/güncellemeden yapıldı.
- Git adayları ve .gitignore salt okunur kontrol edildi. Matched secret değerleri
  rapora kopyalanmadı; kaynak kodu, .gitignore ve README otomatik düzeltilmedi.
- Görsel bazlı yeni [nihai karar CSV'si](STEP36-IMAGE-DECISIONS.csv) oluşturuldu.
  Eski CSV'ler tarihsel kanıt olarak bırakıldı; bugün mevcut dosya iddiası değildir.

## 2. Kaldırılan eski marka varlıkları

| Kesin dosya | Silme öncesi SHA-256 |
|---|---|
| `DataLensAI.Web/public/layout/images/logo-dark.svg` | `50a6fcb83bf6ca94ffd9976f71a3030d2f50f64de248723f7feb1c811b33784b` |
| `DataLensAI.Web/public/layout/images/logo-white.svg` | `15e513f92ec46b85479ae04000886f296c4494bc5b4b0de75cb078e9b6119a86` |
| `DataLensAI.Web/public/demo/images/access/logo-orange.svg` | `e0044d495609c7c575021377c90faa5c9671d747396633b5f7ca35d5bd4620da` |
| `DataLensAI.Web/public/demo/images/error/logo-error.svg` | `9b3746f9da6da9e3cd8d82e5854d816a27e927c732a3e11c413636f2f3fb1506` |
| `DataLensAI.Web/public/demo/images/notfound/logo-blue.svg` | `6ddcfe1794ac5265a59eed2fc202271d1ac7a4b682a2255dc6f907edfd7fa269` |
| `DataLensAI.Web/public/favicon.ico` | `4435b34f3b75388520c6e982e2feb1cc55f4e43dc38eccd9d5a48af9dba64848` |

Yedekler `.local/step36/backup/` ve manifest `.local/step36/manifest.json` altında,
Git tarafından ignore edilen yerel kanıtlardır. Altı yedek hash'i doğrulandı.
Yeni `public/branding/` altındaki dört özgün varlık korunuyor. Başka görsel,
favicon, font veya kaynak dosyası silinmedi. Eski favicon uzantısı ICO olsa da
PNG içeriyordu; yeni gerçek ICO/SVG bundan bağımsızdır ve aynen korunmuştur.

Yeni production build'de altı eski public yol ve altı içerik hash'i yok. Bazı
eski basename'ler yeni datalens-logo-dark.svg adı içinde alt dize olarak geçebilir;
eski dosyayla karıştırılmadı. Kaynak görsel toplamı **142** oldu.

## 3. Nihai görsel lisans kararları

### Ölçüt ve kaynak

Sakai React **10.1.0**, commit **cef0db541432b7fad962a72e7ee2fbbb187500dd**
ve dosya blob/satır sonu karşılaştırması [ADIM 34 planında](STEP34-ASSET-RESOLUTION-PLAN.md)
doğrulanmıştı. Kalan dosyalar aynı hash'lerde. [Yerel tam Sakai lisansı](../DataLensAI.Web/LICENSE-SAKAI.md),
[resmî MIT beyanı](https://raw.githubusercontent.com/primefaces/sakai-react/master/LICENSE.md)
ve [MIT koşulları](https://opensource.org/license/mit) kaynak dağıtımı için olumlu
kanıttır. MIT, kapsamındaki yazılım/ilişkili dosyalarda kullanma, değiştirme ve
dağıtıma izin verir; telif/izin metninin korunması gerekir. İncelenen snapshot'ta
ayrı asset istisna listesi bulunmadı.

**Her dosya için ayrı lisans belgesi olmaması tek başına engel değildir.**
Somut aksi işaret yoksa doğrulanmış upstream MIT kapsamını yok saymıyoruz.
Marka/model haklarına sınırsız izin veya marka desteği iddiası da kurmuyoruz.
Yeni metadata kanıtı varsa o dosyanın durumu ayrıca ayrılıyor. Bu denetim hukuki
hak zincirinin her bilinmeyen unsurunu kanıtlama veya kesin ihlal hükmü değildir.

| Karar kategorisi | Sayı | Sonuç |
|---|---:|---|
| A — mevcut özgün üretim/owner onayıyla yayınlanabilir | 4 | BR02 DataLens AI SVG/ICO varlıkları. Tüm projeyi MIT ilan etmez; özgün proje lisansı kararı henüz verilmedi. |
| B — belirli lisans/bildirim koşullarıyla yayınlanabilir | 107 | Mevcut aktif Sakai görselleri; pinned köken + MIT kanıtı var, dosyaya özgü aykırı hak kaydı tespit edilmedi. Tam MIT/telif metni ve mevcut metadata korunmalı; marka desteği iddia edilmemeli. |
| C — somut üçüncü taraf hak belirsizliği | 2 | nature10.jpg ve nature12.jpg; aşağıdaki metadata kaydı nedeniyle dosya bazında açıklama/izin gerekir. |
| D — kullanılmıyor, kaldırılması isteğe bağlı | 29 | Aktif tüketici bulunmayan diğer eski adaylar. MIT koşullarıyla tutulabilir; sırf unused veya ayrı lisansı yok diye engel değildir. Silme yetkisi yok. |
| **Toplam** | **142** | Her mevcut dosya için yol/hash/kullanım/karar yeni CSV'de. |

### İki dosyaya özgü açık konu (yüksek öncelik, kaynak yayını da etkilenir)

1. `DataLensAI.Web/public/demo/images/nature/nature10.jpg`: EXIF Artist
   (315) ve Copyright (33432), IPTC By-line (2:80) ve Copyright (2:116), XMP
   creator/rights alanlarında PrimeTek dışındaki fotoğrafçıya atıf var.
2. `DataLensAI.Web/public/demo/images/nature/nature12.jpg`: EXIF Artist,
   IPTC By-line ve XMP creator alanlarında ayrı fotoğrafçıya atıf var.

Bu alanlar yalnız genel bir "Copyright" byte araması değildir; Pillow 11.1.0
(zaten kurulu) ile EXIF/IPTC/XMP okunarak doğrulandı. Diğer nature JPEG'lerinin
bazı Copyright işaretleri yalnız ICC renk profili içeriyordu; bunlar otomatik
fotoğrafçı hak engeli sayılmadı. Görseller değiştirilmedi veya indirilmedi.

İki fotoğraf için dosyayla eşleştirilmiş bağımsız yeniden dağıtım lisansı/izin
kaydı araştırmada doğrulanamadı. Arama sonuçlarında aynı isimli farklı fotoğraflar
ve wallpaper siteleri bulunması bu iki dosyaya izin kanıtı olarak kullanılmadı.
Bu, kesin ihlal kanıtı değildir; fakat genel MIT beyanıyla açık üçüncü taraf
creator kaydını koşulsuz kapatmak da doğru değil. İki dosya hâlen hem kaynak
adayına hem production çıktısına giriyor; ikisi de uygulamada tüketicisiz.

**En küçük sonraki çözüm:** yeni açık onayla bu iki dosyayı kaldırmak veya aynı
dosyalara uygulanabilir izin/lisans kanıtı bulmak. Bu tur onay yalnız eski altı
marka varlığı içindi; bu fotoğraflar silinmedi. Diğer 29 adayın kaldırılması bu
engelin çözümü için zorunlu değildir. Demo sayfası temizliğini devam ettirmek yok.

## 4. Güvenlik denetimi sonuçları

Denetim kapsamı: Git'in tracked + untracked/exclude-standard yayın adayları;
metinlerde credential formatı, gizli atama, bağlantı host'u, e-posta/yerel kimlik
işaretleri; dosya yolu ve Git ignore karşılaştırması. Değerler stdout/rapora
aynen basılmadı. Bu tarama tüm olası sırları matematiksel olarak dışlamaz.

- **Gerçek anahtar/token/parola veya gerçek connection string bulgusu: 0.**
- `.local`, işlem yedekleri, Chrome profilleri, geçici ekran görüntüleri,
  test raporları, node_modules, bin/obj/dist, loglar ve DB/yedek uzantıları
  yayın adaylarında yok. 14 temsilî ignore kontrolü **14/14** geçti.
- Gerçek .env ve appsettings.Development.json ignore ediliyor. Güvenli
  .env.example ve appsettings.Development.example.json paylaşılabilir; base
  appsettings.json sır içermeyen genel ayardır. Örnek SQL değerleri yer tutucudur.
- Dataset altında yalnız önceki onaylı dört sentetik CSV var: MAD 11, PCA 60,
  statistics 10, quality 8 veri satırı. Başka kullanıcı CSV'si adaylarda yok.
- `public/demo/data/mail.json` içindeki 26 e-posta alanı reserved örnek
  alan adları kullanıyor. Upstream ile yapısal karşılaştırmada yalnız bu 26 alan
  anonimleştirilmiş; gerçek kullanıcı eklemesi bulunmadı. Testteki userinfo URL'si
  kasıtlı geçersiz/örnek URL testidir; PORTFOLIO raporu aynı anonimleştirmeyi anlatır.
- Font lisanslarındaki upstream yazar/iletişim bilgileri gerekli atıftır; kullanıcının
  özel bilgisi gibi kaldırılmadı. Metadata fotoğrafçı kayıtları da sır değildir;
  fakat yukarıdaki lisans incelemesi için somut kayıttır.
- .gitignore değiştirilmedi. Uygulama sır taraması/izin kontrolü başarısız oldu
  diye güvenlik denetimleri devre dışı bırakılmadı. Başlangıç ağ kısıtları açık
  izinle aşılarak yalnız güvenlik sorguları tekrarlandı; paket kurulmadı.

## 5. Bağımlılık ve lisans sonuçları

### Güvenlik

| Sorgu | Sonuç |
|---|---|
| npm audit --json, geliştirme/geçişli paketler dahil | **0** info/low/moderate/high/critical; toplam 115 bağımlılık girdisi |
| dotnet package list --project DataLensAI.sln --vulnerable --include-transitive --format json --no-restore | API ve test projelerinde **bilinen güvenlik açığı bildirilmedi**; exit 0 |

Bunlar sorgu zamanındaki bilinen advisory verileriyle sınırlıdır; gelecekte açık
çıkmayacağı garantisi değildir. Audit fix, restore/install, paket güncellemesi
veya lockfile değişikliği yapılmadı. Npm/NuGet'in ilk sandbox ağ hataları sonuç
diye sunulmadı; izinli tekrarların başarılı JSON'ları yerel kanıtta saklıdır.

### Korunan lisanslar

- **PrimeIcons 7.0.0 MIT**: package.json + lockfile + kurulu LICENSE doğrulandı;
  docs kopyası, public ve dist kopyaları SHA-256 olarak aynı. [Resmî 7.0.0 lisansı](https://raw.githubusercontent.com/primefaces/primeicons/7.0.0/LICENSE).
- Sakai tam MIT metni ve PrimeReact 10.9.9 / PrimeFlex 3.3.1 docs lisans kopyaları
  korunuyor; kurulu paket metinleriyle normalize eşleşme doğrulandı.
- **126 font / 7 sürüm grubu**: font hash'leri, repo/public/dist tam OFL/Apache
  ve telif kopyaları doğrulandı. Hiçbir font/lisans bildirimi değiştirilmedi.
- Sekiz doğrudan runtime paketinin yedisi MIT, react-transition-group BSD-3-Clause.
  Lockfile'daki 115 girdinin toplam lisansları: MIT 77, Apache-2.0 22, MPL-2.0 12,
  ISC 1, BSD-3-Clause 2, 0BSD 1. Eksik license metadata'sı yok. MPL girdileri
  Lightning CSS ve platform paketleri; hepsi dev:true. Tüm bağımlılıklar MIT diye
  genellenmez. node_modules kaynak/binary paketi bu depoya dahil edilmiyor.
- Backend doğrudan NuGet lisans envanteri mevcut; örneğin CsvHelper MS-PL OR
  Apache-2.0, ML.NET/EF Core MIT. Transitive advisory sorgusu yapıldı, fakat
  bağımsız backend production publish paketi/notice paketi üretilip denetlenmedi.

### Somut production bildirim eksiği (kaynak Git deposundan ayrı)

Mevcut dist'te **15** ayrı bildirim dosyası var: PrimeIcons + 14 font lisans/telif
dosyası. Bunların hash'leri doğru. Ancak aşağıdaki repo metinlerinin dist kopyası yok:

- `DataLensAI.Web/LICENSE-SAKAI.md`
- `docs/third-party/PrimeReact-10.9.9-LICENSE.txt`
- `docs/third-party/PrimeFlex-3.3.1-LICENSE.txt`

Bu yalnız dosya adı kontrolü değildir: dist JS/CSS/TXT/HTML/JSON metinlerinde
Sakai'nin 2018–2022 PrimeTek, PrimeReact'in 2016–2025 PrimeTek, PrimeFlex'in
2016–2023 PrimeTek ve React Community BSD telif/koşul ifadeleri de bulunmadı.
React-transition-group'un [BSD 3-Clause koşulları](https://raw.githubusercontent.com/reactjs/react-transition-group/master/LICENSE)
binary dağıtımda telif, koşullar ve disclaimer'ın dağıtım materyalinde korunmasını
ister. Footer'daki görünür PrimeReact atfı tam lisans metninin yerine geçmez.

**Production dağıtımından önce** vendor edilen/bundle'a giren runtime kodu ve
CSS için tam MIT/BSD ve gerekiyorsa diğer bildirimleri, sürümleriyle bir dağıtım
notice setine taşıma onayı gerekir. Yeni paket kurmadan mevcut metinler kullanılabilir.
Bu tur böyle bir uygulama yapılmadı. Repo zaten Sakai/PrimeReact/PrimeFlex kaynak
metinlerini içerdiğinden bu eksik, kaynak GitHub yayını ile aynı engel değildir.

### Projenin kendi lisansı

MIT (kolay yeniden kullanım), Apache-2.0 (açık patent hükümleriyle daha ayrıntılı
izin) veya açık lisans vermeden kaynak gösterimi seçenekleri kullanıcı kararıdır.
Özgün proje lisansı üçüncü taraf lisanslarını yeniden yazmaz; gerçek hak sahibi
bilgisi seçilmeden telif adı/yılı uydurulmaz. Kök LICENSE henüz yok; bu tek başına
public kaynak deposunu teknik/hukuki olarak imkânsız yapmaz, fakat proje henüz
"tamamı MIT/open source" diye sunulmamalıdır. Yeni LICENSE oluşturulmadı.

## 6. Git yayın adaylarının durumu

Başlangıç kontrolünde **584 mevcut aday**, **0 tracked**, **0 staged** dosya.
Bu rapor ve yeni görsel karar CSV'si sonrasında doğrulanan aday sayısı **586**;
tracked ve staged sayıları hâlâ **0**. İki yeni belgenin dışında yeni aday yok.
Salt okunur git ls-files / status / check-ignore kullanıldı; git add (dry-run dahil),
commit, remote ve push yapılmadı. Tam aday listesi ignore edilen yerel
`.local/step36/candidates.txt` içindedir; sır/gerçek config listesi yayımlanmadı.

| Başlangıç aday kapsamı | Dosya |
|---|---:|
| `.config` | 1 |
| `root files` | 3 |
| `DataLensAI.Api.Tests` | 9 |
| `DataLensAI.Api` | 36 |
| `DataLensAI.Web` | 477 |
| `Dataset` | 4 |
| `docs` | 54 |

Kaynak varlık ile production dağıtımı ayrı: public'deki kullanılmayan dosya da
Git'e ve Vite çıktısına girer. dist/node_modules ignore edilse bile aynı varlık
public içinde duruyorsa risk çözülmez. Mevcut kaynakta 142 görsel var; dist'te
bunlara ek olarak MIT doğrulanmış PrimeIcons SVG fontu bulunabilir, çift sayılmaz.

## 7. Test ve build sonuçları

| Kontrol | Sonuç |
|---|---|
| Frontend npm test | **187/187**, 0 başarısız |
| Backend dotnet test --no-restore | **260/260**, 0 başarısız, 0 skipped |
| Frontend production build | **Başarılı** (Vite 2,91 s; blocker olmayan plugin timing uyarısı olabilir) |
| Backend solution build --no-restore | **Başarılı, 0 hata / 0 uyarı** |
| Chrome altı temel ekran × iki tema × iki viewport | **24/24** |
| Login/Landing/Access/Error/NotFound × iki tema × iki viewport | **20/20** |
| Ek 320 px açık/koyu header/sidebar | Başarılı |
| Altı temel sidebar bağlantısı, G01–G03 yedi NotFound rotası | Başarılı |
| Logo varyantı, SVG/ICO favicon, footer atfı | Başarılı |
| Hata illüstrasyonları, 24 tema kullanım yeri, ikon kataloğu, Table sprite, Nature9 | Başarılı |
| JS hatası / HTTP kaynak hatası / başarısız kaynak isteği | **0 / 0 / 0** |
| Altı eski varlığın source/build yol ve içerik hash'i | Yok; yeni marka dosyaları korunuyor |

**SQL ön kontrolünün kanıtı:** UploadApiFactory, DI'dan AppDbContext'i çıkarıp
RecordingDbContext koyuyor. SqlServer sağlayıcısı yalnız EF change tracking için
unused test ayarıyla yapılandırılmış; SaveChangesAsync override'ı base/provider
çağırmadan bellek kuyruğuna kaydediyor. Analiz testlerinin çoğu DbContext çözümünü
doğrudan reddediyor. Test kaynaklarında CanConnect/OpenConnection/Migrate/EnsureCreated
ve database-health endpoint çağrısı bulunmadı. Startup'ta da DB açan kod yok.
Bu nedenle SQL adlı provider'ın testte görünmesi gerçek bağlantı yapıldığı anlamına gelmiyor.

Chrome yalnız frontend Vite ve ayrı yerel profilde çalıştı. API kuralı sadece
http://localhost:5108/api/* origin/path'ini tarayıcıda simüle etti; /src/api modülleri
engellenmedi. Gerçek API süreci/SQL kurulmadı. Bu kontroller gerçek backend E2E
değildir. Test süreçlerinden yalnız bu aşamada başlatılanlar kapatıldı.

**Hash kapısı:** altı byte yedeği doğrulandı; kapsam dışındaki **584 mevcut aday
dosya** değişmedi. Uygulama kodu, tüm kalan görseller, fontlar, paketler, lisanslar,
README, backend ve .gitignore aynı. Yalnız altı silme + iki yeni denetim belgesi
var. Yerel log/Chrome/build çıktıları ignore edilen türetilmiş dosyalardır.

## 8. GitHub paylaşımını gerçekten engelleyen sorunlar

1. **Kaynak yayını — iki dosyaya özgü hak incelemesi:** nature10.jpg / nature12.jpg
   üçüncü taraf creator/telif metadata'sı taşıyor; aynı dosyaya uygulanabilir izin
   kaydı teyit edilemedi. Çözüm: izin kanıtı veya ayrı onayla yalnız bu iki
   tüketicisiz fotoğrafın kaldırılması. Bu tur kapsamı genişletilmedi.
2. **Production dağıtımı — notice seti eksiği:** Sakai/PrimeReact/PrimeFlex ve
   BSD runtime bildirimlerinin tam metinleri production materyalinde tamamlanmalı.
   Bu konu kaynak deposunun tüm dosyalarını silmeyi veya paket yükseltmeyi gerektirmez.

Aktif gizli bilgi, bilinen dependency açığı veya test/build hatası bulunmadı.
Salt bireysel asset lisans dosyası yokluğu, tüm eski demo sayfaları, 29 unused
aday, tamamlanmamış gerçek SQL E2E veya henüz seçilmemiş proje LICENSE'ı bu raporda
otomatik kaynak-yayın engeli yapılmadı. İki somut dosya ve dağıtım koşulları ayrıldı.

## 9. İsteğe bağlı iyileştirmeler ve README düzeltme listesi

**README içerik doğrulaması:** amaç, teknoloji sürümleri, .NET 10/Node 24, örnek
SQL yer tutucuları, localhost portları, migration hedefinin ayrıca doğrulanması,
endpoint/form sözleşmeleri, veri saklama, MAD minimum 10 / eşik 3.5 / MAD=0,
PCA rank 1 / max(50,10p) / keşifsellik ve 0.5'in evrensel olmadığı kaynakla uyumlu.
Komutlar incelendi; migration, tool restore, npm ci veya gerçek API/SQL çalıştırılmadı.

Gerekli küçük belge güncellemeleri (bu tur README yeniden yazılmadı):

- Eski "demo sayfaları henüz kaldırılmadı" ifadesini G01–G03'te kaldırılan yedi
  route ile kalan demoları ayıracak biçimde güncellemek.
- BR01–BR04 özgün logo/favicon ve bugünkü altı legacy dosya temizliğini, yeni
  nihai rapor bağlantısını eklemek; eski blanket görsel izin ifadesini bu karar
  tablosuyla daraltmak. Son test tarihi ve kaynak/production readiness ayrılmalı.
- Gerçek HTTP/Chrome scriptleri upload sırasında kayıt oluşturabiliyorsa açık
  izin gereğini korumak; eski README komutlarını otomatik E2E tamamlandı sanmamak.
- Görsel yer tutucuları ve CI henüz tamamlanmış özellik diye gösterilmemeli.

İsteğe bağlı: diğer 29 unused görsel, kalan Sakai demo rotaları/menüleri,
reserved e-postalı yetim demo JSON'ları, portföy ekran görüntüleri, proje lisansını
seçme ve otomatik notice CI kontrolü. Yeni demo temizliği gerekli değil.

## 10. Gerçek backend ile uçtan uca test için güvenli uygulama planı

Bu plan **uygulanmadı**; yeni izin gerektirir.

1. Ayrı onayla yerel API'yi boş olduğu doğrulanan portta başlat; çalışan kullanıcı
   sürecini kapatma. Gizli ayarlar ignore edilen dosyada kalır, çıktıya yazılmaz.
2. Önce genel GET /api/health ve sentetik CSV ile quality/statistics/MAD/PCA
   analizlerini gerçek HTTP üzerinden çalıştır. Bu endpoint'ler SQL'e erişmez;
   yine de gerçek API testine geçildiği açıkça kayıtlanır. Chrome mock'u bu testte
   bilinçli olarak devreden çıkarılacak; bugünkü mock kontrolüyle karıştırılmaz.
3. /api/health/database gerçek SQL bağlantısıdır; mevcut aşamanın izni bunu
   kapsamaz. Bu çağrı için ayrıca açık SQL erişim onayı alınmalı.
4. Pozitif upload gerçek veritabanına kalıcı metadata yazar. Önceden dosya adı,
   beklenen tek kayıt ve kalıcılık etkisi gösterilip açık onay alınmadan yapılmaz.
   Alternatif, ayrıca onaylanmış izole test DB/test host'tur; otomatik DB oluşturma yok.
5. Upload sonrası kayıt doğrulama ve temizlik ayrı onaylı olmalı; otomatik DELETE,
   migration, reset veya mevcut kayıtları silme yok. Mevcut API'de metadata silme
   endpoint'i olmadığı için varmış gibi cleanup komutu sunulmaz.
6. Ağ/400/413 hata kontrolleri ve frontend durumları doğrulanır; CSV hücreleri ve
   connection string loglanmaz. Yalnız test için başlatılan süreçler kapatılır.

Bugün gerçek API/SQL akışı bu şekilde çalıştırılmadı; yalnız güvenli TestServer
otomatik testleri ve mock API'li gerçek Chrome UI kontrolü tamamlandı.

## 11. ADIM 36 tarihsel yayın kararı: NOT READY (36.1 ile CONDITIONAL READY)

**Teknik durum başarılı; kaynak depoyu koşulsuz yayımlama onayı verilmiyor.**
İki fotoğraf için somut dosya bazlı hak kararı kapanmadan ve production hedefleniyorsa
eksik notice seti tamamlanmadan READY denmez. Kalan tüm görselleri otomatik yasak
sayma veya kapsamlı demo silme önerisi yok. En küçük sonraki kapsam, kullanıcı
isterse yalnız iki tüketicisiz fotoğrafın ayrı onaylı kaldırılması ve notice
dağıtımının ayrı küçük düzenlemesidir. Bu eylemler yapılmadı.

Paket sürümleri, güvenlik kontrolleri ve mevcut lisans metinleri değişmedi; yeni
root LICENSE, Git add/commit/remote/push veya gerçek SQL işlemi yok. Sonraki
aşamaya geçmeden kullanıcı onayı beklenir.
