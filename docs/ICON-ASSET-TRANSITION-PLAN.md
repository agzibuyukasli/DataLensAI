# ADIM 31.2 — İkon ve varlıklar için güvenli geçiş planı

> **ADIM 31.4:** Font tam lisans/telif kopyaları ve dosya eşlemesi tamamlandı.
> [Güncel font rehberi](licenses/README.md) ve [görsel hakları raporu](IMAGE-LICENSE-REVIEW.md).
> Aşağıdaki eski font plan maddeleri tarihsel kayıttır; görseller henüz kaldırılmadı.

> **ADIM 31.3 güncellemesi:** İlk seçenek, gerçek paket/lisans/bütünlük/audit
> doğrulamasından sonra uygulandı: **PrimeIcons 7.0.0 MIT kurulu**. Aşağıdaki
> 31.2 metni tarihsel plandır; tamamlanan kontroller ve kalan işler sondaki sonuç
> bölümündedir. Lucide/Tabler kurulmadı, ikon sınıfları ve sayfalar değiştirilmedi.

22 Kasım 2026. **Bu dosya uygulama planıdır; değişiklikler henüz uygulanmadı.**
Paket/lockfile, kaynak kodu, ikon, font ve görseller korunmuştur. SQL erişimi,
migration, Git add/commit/push ve kök LICENSE oluşturma yapılmadı.

Yukarıdaki değişiklik yapılmadı ifadesi ADIM 31.2'ye aittir. ADIM 31.3'te yalnızca
onaylı paket/lock değişikliği ve üçüncü taraf MIT bildirimlerinin eklenmesi yapıldı.

## 1. Mevcut PrimeIcons kullanımı

`src/` altındaki TS/TSX/SCSS/CSS metinleri tarandı. Sayılar çalışma anında görünen
ikon sayısı değil, kaynak metni kullanım sayısıdır; demo kod örneklerini de içerebilir.

| Ölçüm | Sonuç |
|---|---:|
| Sabit glyph sınıfı | **93** |
| Sabit glyph başvurusu | **396** |
| Etkilenen kaynak dosyası | **29** |
| `pi-fw` / `pi-spin` yardımcı sınıf başvurusu | **150**, glyph sayısına dahil değil |
| Ortak layout / DataLens alanındaki glyph başvurusu | **73**; sidebar demo menü tanımlarını da içerir |
| Dinamik demo kataloğu | **261 ad**; `properties.name` üzerinden üretilir |
| Sabit + dinamik adların birleşimi | **262 farklı glyph adı** |

Tam sınıf/dosya/satır/sütun listesi [primeicons-occurrences.csv](primeicons-occurrences.csv),
dosya özeti [icon-usage.csv](icon-usage.csv), tüm 93 sınıfın önerilen karşılığı
[primeicons-mapping-plan.csv](primeicons-mapping-plan.csv), dinamik liste
[primeicons-dynamic-catalog.csv](primeicons-dynamic-catalog.csv) içindedir.

Öne çıkan dosyalar: `AppMenu.tsx` 52, `AppMenuitem.tsx` 2, `AppTopbar.tsx` 5,
`AppConfig.tsx` 4, `ApiConnectionStatus.tsx` 4, `dashboard-content.ts` 5,
PCA sayfası 1 sabit glyph başvurusu. Diğerleri Sakai demo/yardımcı sayfalarıdır.
Dashboard'daki `feature.icon` ve menüdeki `item.icon` bu string tanımlarını tüketir;
tek bir tanım birden fazla bileşen/rota üzerinde görünebilir.

### CSS, font ve JavaScript ilişkisi

- `src/main.tsx` yalnızca `primeicons/primeicons.css` import eder.
- Kurulu `primeicons/package.json` `main` / `style` olarak CSS gösterir; bu pakette
  JS giriş noktası, React peer dependency veya bağımlılık listesi yoktur.
- CSS `.pi`, `.pi-fw`, `.pi-spin` ve glyph `::before` kodlarını tanımlar. Beş font
  kaynağı vardır: EOT, WOFF2, WOFF, TTF ve SVG font. Modern tarayıcı çoğunlukla WOFF2
  seçer; beşinin birden her istekte indirilmesi gerekmez.
- PrimeReact 10.9.9 paketinin dependency/peer listesinde PrimeIcons yoktur.
  Button'ın varsayılan spinner'ı ve FileUpload'ın plus/upload/times varsayılanları
  `primereact/icons/*` SVG bileşenleridir. PrimeIcons'u kaldırmak bunları otomatik
  kaldırmaz; açıkça verilen `icon="pi ..."` ve `<i>` etiketleri ise etkilenir.
- Yalnızca fontu veya CSS'i başka sürümle değiştirip diğerini bırakmak glyph kodu
  uyuşmazlığı yaratabilir. Onaylı geçişte paket/CSS/font birlikte değişmelidir.

## 2. Alternatiflerin karşılaştırması

| Seçenek | Doğrulanan kaynak | Uygulama etkisi |
|---|---|---|
| **PrimeIcons 7.0.0** | [Resmî sürüm LICENSE](https://github.com/primefaces/primeicons/blob/7.0.0/LICENSE), [package.json](https://github.com/primefaces/primeicons/blob/7.0.0/package.json): MIT | Aynı CSS sınıf sözleşmesi; en düşük kaynak kodu değişikliği adayı. |
| **Lucide React** | [Resmî lisans](https://lucide.dev/license): genel ISC, belirtilen Feather türevleri MIT | React SVG; doğrudan CSS sınıfı yerine geçmez. Tamamı MIT diye sunulmamalı. |
| **Tabler Icons React** | [Resmî LICENSE](https://github.com/tabler/tabler-icons/blob/main/LICENSE): MIT | MIT tercihi için SVG alternatifi; Lucide gibi render ve model uyarlaması gerektirir. |

PrimeIcons **8.0.2'nin** özel lisansı 7.0.0 MIT metniyle değiştirilemez. Önerilen şey
8.0.2 dosyalarını yeniden etiketlemek değil; onaydan sonra gerçek 7.0.0 artifact'ini
inceleyip gerekiyorsa paketi o sürüme sabitlemektir.

### 7.0.0 ad kapsaması kontrolü

Resmî `7.0.0` tag'inin CSS'i yalnızca ignore edilen `.local/` içine indirilerek
karşılaştırıldı. **93/93 sabit sınıf ve 261/261 katalog adı mevcut; eksik ad yok.**
`pi-fw` ve `pi-spin` de tanımlı. Dolayısıyla ad/sınıf bakımından mevcut 262 farklı
glyph için yeniden eşleme gerekmiyor. Bu test glyph görünümünün piksel eşitliği,
seçilecek npm tarball'ının lisansı/integrity'si veya güvenlik taraması değildir.

### React SVG uyumluluğu

Lucide [React kılavuzu](https://lucide.dev/guide/react) inline SVG, TypeScript ve
seçili importların bundle'a alınmasını destekler. Resmî `lucide-react/package.json`
React 19 peer kapsamını içerir. Tabler'ın [React kılavuzu](https://docs.tabler.io/icons/libraries/react)
SVG bileşenlerini, boyut/stroke/currentColor desteğini açıklar; resmî
`packages/icons-react/package.json` React >=16 bildirir. Bunlar mimari uygunluk
kanıtıdır; kurulu bir alternatif üzerinde build veya React 19 testi yapılmadı.
Seçilecek kararlı npm sürümünün LICENSE/peer/type bilgisi ayrıca doğrulanmalıdır;
geliştirme dalındaki sürüm numarası npm sürümü kabul edilmemelidir.

PrimeReact'in kurulu `utils/utils.d.ts` dosyasındaki `IconType`, ReactNode veya
render fonksiyonu kabul eder; `Button.icon/loadingIcon`, FileUpload seçenekleri,
Dropdown/MultiSelect ikonları bu sözleşmeyi kullanır. Bu alanlara SVG bileşeni
verilebilir. Varsayılan PrimeReact SVG'lerini değiştirmek gerekli değildir.

Sakai'nin yerel `MenuModel.icon` ve dashboard özellik modeli **string** tipindedir;
`AppMenuitem.tsx` ve dashboard bunu `<i className=...>` ile render eder. Buralara
doğrudan ReactNode vermek yetmez. SVG seçilirse küçük, açık bir eşleme/render
katmanı ve ilgili tip değişikliği gerekir; router/event davranışı korunmalıdır.

### Doğrudan ve özel eşlemeler

CSV'de **81 anlamsal doğrudan aday**, **12 özel karar** vardır. Doğrudan ifadesi
isim/anlam karşılığıdır; CSS string'inin SVG bileşeniyle değişikliksiz çalışması değildir.
Örnekler: `pi-upload` → Upload, `pi-cog` → Settings, `pi-bars` → Menu,
`pi-chart-bar` → ChartColumn, `pi-times` → X. Önerilen export adları seçilecek
alternatif sürümünde doğrulanmalıdır; Tabler isimleri genellikle `Icon...` öneki kullanır.

Özel 12 sınıf:

| Sınıflar | Gereken karar |
|---|---|
| `pi-apple`, `pi-discord`, `pi-facebook`, `pi-github`, `pi-google`, `pi-microsoft`, `pi-twitter` | Marka ikonu/ayrı varlık doğrulaması veya ilgili demo kontrolünü sadeleştirme. Örneğin Lucide Apple meyve ikonu Apple marka logosunun yerine otomatik seçilmemeli. |
| `pi-prime` | PrimeTek markası; özgün ürün ikonu veya demo marka öğesi kararı. |
| `pi-circle-fill`, `pi-star-fill` | İç dolgu ve stroke ayarı; outline eşdeğeri görsel olarak aynı değildir. |
| `pi-sitemap` | Network/Hierarchy gibi anlam eşlemesi; görünüm birebir değildir. |
| `pi-spinner` | Loader bileşeni + animasyon/reduced-motion; SVG tek başına dönmez. |

Dinamik 261 ikonlu katalog için mevcut string birleştirme SVG çözümünde çalışmaz.
Tüm kütüphaneyi dinamik import etmek yerine demo kataloğunu ürün kapsamından ayırma
veya sınırlı açık eşleme tercih edilmeli. PrimeIcons 7 seçeneğinde bu render değişmez.

## 3. Geçiş riskleri ve kabul kontrolleri

| Risk | Kontrol |
|---|---|
| CSS silinince boş sidebar/düğme ikonları | Import kaldırılmadan bütün literal/dinamik kullanım kapsaması doğrulanmalı. |
| SVG boyut, baseline, menü aralığı farklılığı | Mevcut `layout-menuitem-icon`, `layout-submenu-toggler`, 1em ölçüleri ve `currentColor` korunmalı; açık/koyu/mobil bakılmalı. |
| Dolgu, hover ve aktif rota renkleri | Filled ikonlar ve marka ikonları ayrıca incelenmeli; global font seçicileri SVG'ye uygulanmamalı. |
| Spinner ve submenu dönüşü | Loading, menü expand/collapse, reduced-motion, klavye/focus kontrolleri test edilmeli. |
| Erişilebilir ikon-only kontroller | aria-label, dekoratif ikonlarda aria-hidden ve mevcut disabled/loading davranışı korunmalı. |
| Eski CSS/fontun cache veya dist'te kalması | Yalnızca projeye ait üretilmiş çıktılar yeniden üretilip bundle istekleri denetlenmeli; kullanıcı süreçleri izinsiz kapatılmamalı. |
| Testlerin sınıf adlarına bağlı olması | İkon selector testleri davranış/erişilebilirlik açısından gözden geçirilmeli; eski analiz testleri korunmalı. |

Paket değişikliği analiz/CSV/API algoritması değiştirmeyi gerektirmez. Olası işlevsel
risk çoğunlukla görünmez kontroller, loading göstergesi ve menü kullanılabilirliğidir.

## 4. Git ve doğrudan kopya ayrımı

`git ls-files --stage` çıktısı boş: **şu anda hiçbir dosya Git tarafından takip
edilmiyor**. Aşağıdaki ayrım staging yapılırsa neyin aday olduğunu gösterir:

| Dosya grubu | Mevcut durum |
|---|---|
| package.json / package-lock.json | Untracked, ignore edilmiyor; paylaşım adayı. Paket adı/sürümü/indirme kaydı içerir; paketin font/SVG içeriği değildir. |
| `node_modules/primeicons/` | Git ignore; npm paket CSS/font/357 raw SVG doğrudan depo adayı değil. |
| `dist/` | Git ignore; yayımlanacak build artifact'i ayrı dağıtım kapsamıdır, font içerebilir. |
| `public/themes/` | 56 CSS + 126 font ignore edilmiyor; **doğrudan üçüncü taraf kopyası**. |
| `public/demo/` | 122 dosya ignore edilmiyor; 101 görsel ve 21 JSON içinde ikon geometri verisi var. |
| `public/layout/`, favicon, bayrak sprite'ı | 48 + 1 + 1 dosya ignore edilmiyor; doğrudan varlık kopyası. |
| `src/layout`, Sakai kökenli demo/stil/tipler | Üçüncü taraf kaynak uyarlaması; mevcut Sakai MIT bildirimi korunmalı. |
| `docs/third-party/` | Lisans metni kopyaları; ikon çalışma dosyası değildir. Tarihsel 8.0.2 incelemesi yeni seçilen sürümün lisansı yerine geçmez. |

Toplam public varlık + sprite adayı **354** dosyadır; fontlar bu sayının içindedir.
Lisans dosyalarının korunması ve MIT/özel lisans kapsamı yalnızca manifestin varlığına
bakılarak çözülemez. Kaynak deposu ve host edilen build ayrı değerlendirilmelidir.

### `icons.json` için doğrulanan ek kanıt

`public/demo/data/icons.json` **261 ikonun 554 vektör path kaydını** içerir. Sadece
ad listesi değildir. `metadata.name=primeicons`, `metadata.license=MIT` ve MIT URL'si
vardır. `IconService.tsx` dosyayı `/utilities/icons` demo sayfasına taşır; sayfa glyph
çizerken adı kullanır, JSON'daki path geometrisini kullanmıyor olması kopyayı ortadan kaldırmaz.

Kaydedilmiş Sakai commit'inden resmî `public/demo/data/icons.json` yeniden indirildi;
**yerel dosyayla SHA-256 birebir eşleşti**. Aynı commit'in LICENSE.md metniyle
yerel LICENSE-SAKAI.md, satır sonu/BOM farkları normalize edilince aynı çıktı.
Bu, önceki kaynak belirsizliğini azaltan MIT kaynak kanıtıdır; JSON'un 8.0.2'den
alındığı söylenmemelidir. Sakai/PrimeTek MIT telifi korunarak ele alınmalı; yalnızca
metadata URL'si tam lisans metninin yerine geçirilmemelidir.

## 5. Font ve görsel planı

| Grup | Korunması/planlanması gereken dosyalar | Dayanak |
|---|---|---|
| Inter | 3.012/3.015/3.019 ve Variable 4.000 telifleri + tam OFL 1.1 | `font-inventory.csv` name tabloları; resmî Inter v3.19/v4.0 LICENSE.txt |
| Poppins | 4.004 / 2020 Poppins Project Authors + tam OFL 1.1 | Yerel metadata; Google Fonts Poppins OFL.txt |
| Lato | 1.104 / tyPoland Lukasz Dziedzic, Reserved Font Name Lato + OFL 1.1 | Yerel metadata; Google Fonts Lato OFL.txt |
| Roboto | 2.137 / Copyright 2011 Google + Apache-2.0 metni, varsa kaynak NOTICE | Yerel metadata; Roboto 2 LICENSE ve Apache §4; yeni Roboto lisansı kullanılmamalı |

Tam lisans metinleri ve ilgili telifler fontlarla birlikte dağıtımda erişilebilir
olmalı. Değiştirilmeyen fontlarda lisans ailesi ve Reserved Font Name bilgileri
korunmalı. Yalnızca doküman bağlantısı yeterli kabul edilmemeli. Bu turda dosya eklenmedi.

Görsel → kaynak/JSON → sayfa zinciri [image-page-usage.csv](image-page-usage.csv)
dosyasında **149 public demo/layout görseli** için ayrı verilmiştir. Favicon ve bayrak
sprite'ı ayrıca mevcut ana envanterdedir. Sayfa grupları:

- Avatarlar: UI Kit table/misc; müşteri JSON'ları üzerinden table.
- Ürün fotoğrafları: CRUD, UI Kit list/media/overlay/table; ProductService üzerinden dolaylı yüklemeler.
- Galleria/nature görselleri: özellikle media; bazı nature dosyalarında başvuru yok.
- Landing/blocks SVG ve görselleri: `/landing`, `/blocks`.
- Auth logo/illüstrasyonları: `/auth/login`, `/auth/access`, `/auth/error`.
- NotFound logosu: `/pages/notfound` ve `*` fallback; rastgele silinmemeli.
- Timeline görselleri: `/pages/timeline`.
- Sakai logo/banner ve tema önizlemeleri: ortak layout; ana analiz ekranlarında da görünebilir.

Altı ana DataLens ekranı demo fotoğraflarına doğrudan bağımlı değil. Bu, tüm
`public/demo` dizininin güvenle silinebileceği anlamına gelmez. Önce kullanılmayan
sayfaların ürün menüsünden ayrılması; sonra referansların ve belirsiz görsellerin
onayla temizlenmesi önerilir. İzin zinciri kanıtlanamayan fotoğraf/marka görselleri
korunacaksa kaynak/lisans kanıtı gerekir; kesin izinsiz oldukları iddia edilmedi.

## 6. Önerilen bildirim dizini — henüz oluşturulmadı

```text
docs/third-party/
  sakai/                  # Sakai kaynağı, commit ve MIT/telif
  primeicons-7.0.0/        # Yalnızca bu paket seçilirse gerçek sürümün lisansı
  fonts/
    inter/                # OFL + sürüm/telif kaydı
    poppins/              # OFL + telif kaydı
    lato/                 # OFL + RFN/telif kaydı
    roboto-2.137/         # Apache-2.0 + telif/varsa NOTICE
  packages/               # MIT/BSD/Apache/ISC ve gereken NOTICE dosyaları
  images/                 # Tutulan görsellerin kaynak/izin/atıf kaydı
DataLensAI.Web/public/third-party-notices/
  ...                     # Build'e taşınacak bildirim kopyaları
```

Mevcut LICENSE-SAKAI.md ve docs/third-party kopyaları silinmemeli. Kaynak repo için
docs düzeni, statik build için public bildirimleri birlikte düşünülmeli. Gelecekte
kök LICENSE yalnızca özgün kod kapsamıyla, kullanıcı telif/lisans onayından sonra oluşturulur.

## 7. Önerilen minimum değişiklik sırası

1. **Bu planı onaylamak.** Henüz paket veya ekran değişikliği yapılmadı.
2. **İlk seçenek: resmî MIT PrimeIcons 7.0.0 npm artifact'ini doğrulamak.** Gerçek
   tarball LICENSE, registry/integrity, güvenlik ve mevcut sınıf kapsaması kontrol
   edilir. Uygunsa ayrı onaylı işte sürüm sabitlenir; 8.0.2 kaldırılır. Ek SVG
   kütüphanesi kurulmaz, 29 kaynak dosyası gereksiz yere yeniden yazılmaz.
3. Font telif ve tam lisanslarını kaynak + build dağıtımı için hazırlamak;
   mevcut bildirimleri ve kanıtlı MIT ikon kataloğunun kaynak kaydını korumak.
4. Görsel izinleri net olmayan, ana akış için gereksiz demo/marka varlıklarını
   kullanıcı onayıyla hedefli temizlemek veya açık lisanslı varlıkla değiştirmek.
   NotFound, ortak logo ve tema paneli bağımlılıkları birlikte ele alınır.
5. Frontend test/build, backend regresyonları ve gerçek tarayıcıda sidebar,
   ikon-only düğmeler, loading, dosya seçimi, tema/mobil kontrollerini çalıştırmak.
   Son bundle'da eski 8.0.2 font/CSS kalmadığını doğrulamak.
6. Yalnızca MIT 7 seçeneği doğrulanamazsa/tercih edilmezse **Tabler SVG geçişini**
   ayrı kapsam olarak onaya sunmak. Lucide de ISC + ilgili MIT bildirimleri kabul
   edilirse seçenek olur; ikisini birden kurmak gerekmez.
7. En son aday dosya/ignore/lisans incelemesi, kullanıcı onaylı özgün kod lisansı,
   ardından ayrıca onaylanan ilk staging/commit/push.

**Öneri:** Mevcut tasarımı korumak için doğrulama koşullu MIT PrimeIcons 7 geçişi
en az değişiklikli yoldur. SVG'ye geçmek yapılabilir ama bu aşamadaki lisans sorunu
için daha fazla tip, render ve görsel regresyon riski doğurur. Bu bir uygulanmış
paket değişikliği veya eski sürüm için güvenlik garantisi değildir.

## ADIM 31.3 — tamamlanan uygulama

| Aşama | Doğrulanan sonuç |
|---|---|
| A — Registry | primeicons@7.0.0 sürümü/MIT beyanı ve tarball SHA-512/SHA-1 registry ile eşleşti. |
| A — Resmî kaynak | Tarball LICENSE ve CSS, GitHub 7.0.0 tag'iyle normalize metin olarak aynı. |
| A — İçerik | 323 dosya, 5 font biçimi, 313 raw SVG, 314 CSS glyph sınıfı; kurulum script'i/çalışma bağımlılığı yok. |
| A — Uyumluluk | Gerçek npm CSS'inde 93/93 sabit ve 261/261 katalog adı mevcut. İnceleme audit'i 0 açık. |
| B — Paket | npm ile yalnızca 7.0.0'a geçildi; tam sürüm sabit. Başka paket sürümü değişmedi. |
| B — Lockfile | Yalnızca kök primeicons sürümü ve paket girdisi farklı. npm'nin budadığı iki ilgisiz optional metadata kaydı önceki haliyle korundu. |
| B — Korunanlar | 528 mevcut korunan kaynak dosyasında hash değişikliği yok; MIT icons.json, tüm demo/tema/font varlıkları korundu. |
| C — Otomatik test | Frontend 187/187; backend 260/260; iki build başarılı, backend 0 hata/uyarı. |
| C — Güvenlik | Gerçek son lockfile üzerinde npm audit 115 kayıt için 0 açık; audit fix veya tarama bastırma yok. |
| C — Chrome | 24 ekran/tema/viewport durumu, 6 sidebar rotası, 93 glyph kontrolü ve 71 mevcut akış kontrolü başarılı. |
| C — Dağıtım bildirimi | Repo + public + dist MIT metinleri kurulu paketin LICENSE hash'iyle aynı. |

Görsel kontrol piksel eşitliği göstermedi: eski ve yeni fontlar 93 glyph'te farklı
render olur. Menünün bars simgesi, grafik ikonları, ok/chevron ve check simgeleri
genellikle daha iri/kalın görünür. 7.0.0 fontunun gerçekten yüklendiği ağ yanıtı
hash'iyle doğrulandı; ikon kaybı veya kritik işlevsel uyumsuzluk görülmedi.

Geçerli upload, tarayıcı testinde intercept edilip yerel 201 yanıtıyla simüle edildi;
SQL'e INSERT yapılmadı. Analiz akışları sentetik dosyalar kullanır. Yeni migration,
algoritma değişikliği, Git staging/commit/push veya özgün kod LICENSE'ı yoktur.

### Geri alma hazırlığı ve kalan işler

Başlangıçtaki package.json, lockfile ve yalnızca eski primeicons paket dizini,
ignore edilen `.setup/step31-3/` altında yedeklendi. Kritik uyumsuzluk olsaydı
yalnızca bu çalışmanın paket değişikliği bu yedeklerle geri alınacak; ilgisiz
kullanıcı dosyaları veya mevcut süreçler geri alınmayacaktı. Kritik ürün uyumsuzluğu
olmadığından geri alma uygulanmadı. Eski özel lisanslı inceleme kopyası Git'e eklenmez.

MIT bildirimi [repo kopyasında](third-party/PrimeIcons-7.0.0-MIT.txt) ve
[public kopyasında](../DataLensAI.Web/public/third-party-notices/PrimeIcons-7.0.0-MIT.txt)
korunur. Eski 8.0.2 lisans raporu tarihsel kanıttır; aktif bağımlılık değildir.
126 font için tam OFL/Apache/telif bildirimleri, belirsiz fotoğraf/SVG kaynakları
ve özgün proje için lisans/telif sahibi onayı hâlâ ayrı işlerdir. Bu geçiş,
deponun tüm üçüncü taraf varlıklarını otomatik MIT yapmaz.
