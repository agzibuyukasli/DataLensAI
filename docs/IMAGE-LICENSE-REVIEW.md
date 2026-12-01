# ADIM 33 — GitHub öncesi güncel görsel lisans denetimi

**Güncel durum — BR04:** 148 kaynak görsel mevcut (144 eski üçüncü taraf + 4
özgün BR02 varlığı). IMG01'de beş JPG, BR04'te yalnız iki banner kaldırıldı.
Aşağıdaki ADIM 33/34 sayımları tarihsel araştırmadır; güncel currentState alanı
ve en sondaki BR04 kaydı esas alınmalıdır. Kalan belirsiz izinler kapanmış sayılmaz.


**Güncel karar kaydı:** [STEP33-IMAGE-DECISIONS.csv](STEP33-IMAGE-DECISIONS.csv).
**Güncel çözüm planı:** [STEP34-ASSET-RESOLUTION-PLAN.md](STEP34-ASSET-RESOLUTION-PLAN.md).
G01–G03 tamamlanmıştır; yeni demo temizliği başlatılmamıştır. ADIM 34 köken
kanıtlarını güçlendirir; ADIM 33 sayımını ve açık üçüncü taraf izin ayrımını korur.
ADIM 31.4/32 bölümleri tarihsel inceleme kaydıdır.

## ADIM 34 — araştırmayla güçlenen kanıtlar ve çözüm kararı

- Sakai **10.1.0**, kayıtlı **cef0db541432b7fad962a72e7ee2fbbb187500dd** commit'inin
  package.json dosyasından doğrulandı. Mevcut yerel upstream deposu aynı HEAD'i
  ve resmî primefaces/sakai-react origin'ini taşıyor. Yerel Git nesneleri salt okunur
  incelendi; yeni görsel indirilmedi.
- **151 görselin kökeni eşleşti:** 125 dosya byte/blob düzeyinde aynı; 26 SVG
  yalnız CRLF/LF farkıyla aynı metin. Favicon için doğru upstream yol
  **app/favicon.ico**, sprite için **styles/demo/flags/flags_responsive.png**.
  Önceden public/favicon.ico varsayımıyla aramak eksik sonuç verirdi. CSV'ye her
  dosyanın upstream yolu, blob'ları, eşleşme türü ve commit'e bağlı URL'si eklendi.
- Commit'teki tam MIT lisansı, mevcut LICENSE-SAKAI.md ile satır sonu/dış boşluk
  normalizasyonunda eşleşti. Yerel metin değiştirilmedi. [Resmî güncel MIT metni](https://raw.githubusercontent.com/primefaces/sakai-react/master/LICENSE.md)
  web'den doğrulandı; telif/izin bildirimini kopyalarda koruma şartı var. Lisans
  kapsamındaki repo kodu ve özgün ilişkili varlıklar için olumlu kanıt budur.
- İncelenen commit'te ayrı asset lisans/atıf dosyası veya incelenen README/kaynak/SVG
  metinlerinde ek fotoğraf lisansı zinciri bulunmadı. Resmî sakai-assets kök sayfası
  incelendi; kök görünümünde ayrı izin açıklaması bulunması doğrulanamadı. Sırf
  public repo olması izin sayılmadı. Bu, kanıtın hiçbir yerde bulunamayacağı veya
  tüm asset'lerin izinsiz olduğu anlamına gelmez.
- **Dosya kökeni doğrulandı, bağımsız fotoğraf/model/marka/gömülü içerik hakları
  kesinleşmedi.** Genel MIT beyanı yok sayılmıyor; ayrı hak zincirinin tamamlandığı
  da varsayılmıyor. Bu nedenle 151 satırın belirsizlik durumu korunarak kanıt
  alanları güçlendirildi. Font ve PrimeIcons 7.0.0'ın önceki onayları değişmedi.

36 tüketicisiz adayın güncel import/glob, CSS url(), JSON ve public yol taramasında
**36'sı düşük riskli kaldırılabilir aday**, 0'ı dinamik kullanım şüpheli, 0'ı korunmalı
olarak sınıflandırıldı. Bunlar yalnız uygulama içi kanıt sınırındaki sonuçlardır;
harici direct-URL tüketimini kesin dışlamaz. Tema seçicisi 20 sabit önizleme kullanır;
diğer 24 önizlemeyi tema adına göre dinamik yüklemiyor. Tema CSS seçimi ayrı akıştır.

İlk teklif **A34-IMG01**: yalnız nature1.jpg–nature5.jpg (beş kesin dosya). Tam
yolları, boyutları, SHA-256 değerleri, beş dosyalık yedek ve geri alma/test kapıları
[çözüm planında](STEP34-ASSET-RESOLUTION-PLAN.md). **Henüz kaldırma onayı veya silme yok.**

31 aktif varlık için logo/favicon/banner, hata SVG'leri, 20 önizleme ve sprite
ayrı ele alındı. 84 demo görseli 10 mevcut demo sayfasına bağlandı; **35 görsel
birden fazla sayfa tarafından paylaşılıyor**. Dosya bazlı tüketiciler ve örtüşen
sayfa sayıları planda listelenir. Demo sayfası silmek yerine önce izin kanıtıyla
koruma, olmazsa aynı yol/ölçülerde izinli alternatif planı uygulanabilir; böyle bir
değiştirme yapılmadı ve toplu uygulama yetkisi istenmiyor.

151 kaynak dosya ve mevcut production kopyaları dağıtım açısından ayrı tutulur.
İsteğe bağlı demo sadeleştirmesi devam ettirilmez. Yayın kapısı tutulacak dosyaların
izin/bildirim kararları ve kaynak/dist manifest kontrolüdür; tüm dosyaları veya
tüm demo sayfalarını değiştirmek zorunlu ilan edilmez. Bu tur yalnız rapor/karar
CSV'si/plan yazıldı; uygulama, görsel, CSS, JSON, paket, Git index'i ve G01–G03
değişmedi. Test/build/Chrome yeniden çalıştırılmadı.

## ADIM 33 özeti — kapsam ve sayılar

Tarih: 22 Kasım 2026. Kaynak/public dosyaları, mevcut TS/TSX/SCSS/CSS/HTML
referansları, JSON değerleri, servis çağrı yerleri ve mevcut G03 production çıktısı
incelendi. Hiçbir görsel, font, kaynak kodu, paket veya Git index'i değiştirilmedi.
CSV'de her dosya için tür, bayt boyutu, SHA-256, kullanım, dinamik/JSON/CSS
bağlantısı, lisans kanıtı, Git/build kapsamı ve üç karar seçeneği bulunur.

| Ölçüm | Sonuç |
|---|---:|
| Projeye kopyalanmış kaynak görsel dosyası | **151** |
| Public altındaki görseller | 150 |
| Src içindeki görseller | 1 (global CSS bayrak sprite'ı) |
| Dosyaya özgü eksiksiz yeniden dağıtım izin zinciri doğrulanan | **0** |
| DataLens AI için özgün üretildiği doğrulanan | **0** |
| Kaynağı dahi bilinmeyen / yalnızca lisans kanıtı eksik sınıfı | 0 |
| Üçüncü taraf; dosyaya özgü izin zinciri belirsiz | **151** |
| Altı temel sayfada doğrudan görsel dosyası kullanımı | **0** |
| Ortak layout / hata / tema / global CSS bağlantılı | **31** |
| Yalnız kalan demo sayfalarına bağlı | **84** |
| Etkin kaynak tüketicisi bulunmayan aday | **36** |
| GitHub kaynak adayı olan görsel | **151** (henüz staged/tracked değil) |
| Mevcut production çıktısında aynı hash ile bulunan görsel | **151** |

**0 doğrulanmış** ifadesi bu 151 görselin dosyaya özgü izin zinciri ölçütüne
göredir; "projede lisans yok" veya "151 dosya kesin izinsiz" anlamına gelmez.
Hepsi Sakai kaynak kaydı altında ve genel MIT bildirimiyle geliyor. Ancak önceki
incelemeden bu yana her fotoğraf/marka/illüstrasyon için ayrı üretici ve yeniden
dağıtım kanıtı eklenmemiştir. İhtiyatlı sınıflandırma bu eksikliği açık bırakır.

Dosya uzantıları: public içinde 26 SVG, 48 PNG, 75 JPG, 1 ICO; src içinde 1 PNG.
Fontlar, paket kurulum kopyaları (`node_modules`), `.setup` inceleme kopyaları ve
üretilen `dist` dosyaları 151 özgün kaynak dosyasına tekrar eklenmez. Bunların
aynı dosyayı çoğaltması yeni bir kaynak görsel sayılmaz. `dist` ayrıca karşılaştırıldı.

### Kullanım kategorileri ve sorunlu aktif varlıklar

**Temel altı ekran:** dashboard, upload, kalite, istatistik, MAD ve PCA kaynaklarında
doğrudan img/Image, image URL veya CSS background görseli bulunmadı. Grafikler
Chart.js ile çizilir; kalıcı görsel dosyası değildir. Bununla birlikte bu ekranlar
ortak layout üzerinden aşağıdaki görselleri kullanır. "Ana ekranlar görsel haklarından
tamamen bağımsız" sonucu çıkarılmamalıdır.

**31 ortak/hata/tema/CSS varlığı (P1, yayın öncesi karar):**

- `public/layout/images/logo-dark.svg`, `logo-white.svg`: Topbar/Footer ve landing
  tema koşuluna göre kullanır. G03 sonrasında da aktiftir.
- `public/layout/images/banner-primeblocks.png`, `banner-primeblocks-dark.png`:
  sidebar tema koşuluyla kullanır. Ürünün analiz işlevi için gerekli değildir;
  kaldırma seçeneği varsa önce onaylı bağlantı/referans düzenlemesi gerektirir.
- `public/layout/images/themes/` altında **20 aktif önizleme**: Lara light/dark
  blue/indigo/purple/teal (8), Bootstrap4 light/dark blue/purple (4), MD light/dark
  indigo/deeppurple (4), Soho light/dark (2), Viva light/dark (2). AppConfig'te
  24 kullanım yeri 20 benzersiz dosyaya karşılık gelir. Tema paneli korunmalıdır.
- `public/favicon.ico`: index.html bağlantısı.
- `public/demo/images/access/asset-access.svg`, `access/logo-orange.svg`,
  `error/asset-error.svg`, `error/logo-error.svg`, `notfound/logo-blue.svg`:
  üç korunacak hata sayfası. NotFound, kaldırılmış route'ların fallback'idir.
- `src/styles/demo/flags/flags_responsive.png`: main.tsx → Demos.scss → flags.css
  → CSS `url()` zinciriyle paketlenir. Table'ın dinamik flag sınıfları kullanır;
  temel sayfalarda görünür bayrak bulunmaması global CSS bağımlılığını kaldırmaz.

Önceki 30 korunan görsel listesine sprite eklenince bu kategoride 31 dosya vardır.
P1, ihtiyatlı yayın önceliğidir; kesin hukuki ihlal hükmü değildir. Tüm kesin
yollar ve tüketiciler CSV'dedir. Aktif dosyaları otomatik silmek güvenli değildir.

**84 demo bağlantılı görsel (P2, dağıtımdan önce karar):** avatar/ürün fotoğrafları,
galleria büyük/küçük görselleri, nature9, landing/blocks/timeline/login görselleri
ve flag placeholder. Kalan CRUD/list/media/overlay/table/misc, landing, blocks,
timeline ve login kaynaklarıyla ilişkilidir. Input'un G03'te kalkması flag
placeholder'ı yetim bırakmadı; Table hâlâ kullanır. Liste dosya bazında CSV'dedir.
Model/fotoğrafçı/marka izinleri genel MIT kanıtıyla otomatik doğrulanmış sayılmaz.

**36 tüketicisi bulunmayan aday (P2, en az ürün etkili karar):**

- `public/demo/images/avatar/profile.jpg`;
- `public/demo/images/nature/nature1.jpg`–`nature8.jpg`, `nature10.jpg`–`nature12.jpg`
  (11 fotoğraf; nature9 aktif overlay demosunda korunur);
- `public/layout/images/themes/` içindeki 24 önizleme: arya-blue/green/orange/purple,
  fluent-light, luna-amber/blue/green/pink, mira, nano, nova/nova-accent/nova-alt,
  rhea, saga-blue/green/orange/purple, tailwind-light, vela-blue/green/orange/purple.

Bunlar "kesin kullanılmıyor" değil, statik/dinamik/JSON/CSS incelemesinde etkin
tüketicisi bulunmamış adaylardır. Dışarıdan doğrudan URL tüketimi veya taramanın
kaçırdığı çalışma zamanı kullanımı kesin dışlanamaz. Hepsi GitHub ve build
kapsamındadır; otomatik silme yapılmadı.

### Dinamik yollar, JSON, gömülü ve harici görseller

- Logo/banner template string'leri light/dark dallarıyla, AppConfig önizlemeleri
  ayrı ayrı incelendi. Tema CSS dosyasının adının dinamik olması, her önizleme
  görselinin kullanıldığı anlamına gelmez.
- ProductService/CustomerService/PhotoService loader'ları mevcut çağrı yerleriyle
  tekrar eşleştirildi. JSON'daki `image`, temsilci avatarı, `itemImageSrc` ve
  `thumbnailImageSrc` değerleri yalnızca düz metin referansı olarak bırakılmadı;
  ürün/avatar/galleria URL şablonları ve mevcut tüketicileri de CSV'ye bağlandı.
  Çağrılmayan loader/JSON tek başına etkin sayfa tüketimi sayılmadı.
- SVG dosyalarının içinde de görsel olabilir: landing `mockup.svg` ve
  `mockup-desktop.svg` içinde toplam **4 data:image başvurusu** var. Bunlar iki
  kapsayıcı SVG'nin izin kararına dahildir; ayrı fiziksel dosya olmadığı için
  toplam 151'e yeniden eklenmez. İzin incelemesinde gömülü raster içerik de
  dikkate alınmalıdır. TS/TSX/HTML içinde ek inline SVG bulunmadı.
- Table ürün görseli yüklenmezse `https://www.primefaces.org/wp-content/uploads/2020/05/placeholder.png`
  adresine fallback yapabilir. Bu dosya projede kopya olarak bulunmadığı için 151
  dosyaya veya Git dağıtımına dahil değildir; harici kaynak/erişim bağımlılığıdır.
  Bu aşamada indirilmedi veya referansı değiştirilmedi.

### Lisans kanıtı ve sınıflandırma ölçütü

CSV'nin `licenseStatus` alanı dört olası kararı ayırır: açık dosya lisans kanıtı,
doğrulanmış özgün üretim, kaynak/lisans kanıtı eksikliği ve üçüncü taraf yeniden
dağıtım belirsizliği. Bugün 151 satırın tamamı son sınıfta: Sakai kaynağı biliniyor,
fakat dosyaya özgü hak zinciri tamamlanmış sayılmıyor. Diğer üç sınıf sıfırdır.
Bu, tek tek görsellerin yasaklı olduğu iddiası değildir.

Yerel kaynak kanıtı `DataLensAI.Web/SAKAI-SOURCE.json` içindeki
`cef0db541432b7fad962a72e7ee2fbbb187500dd` referansı ve
`DataLensAI.Web/LICENSE-SAKAI.md` MIT metnidir. Resmî
[Sakai LICENSE.md](https://github.com/primefaces/sakai-react/blob/master/LICENSE.md)
bu turda yeniden açıldı: PrimeTek MIT bildirimi ve telif/izin metnini koruma şartı
mevcut. Master kaydı tarihsel commit'e özel varlık izni kanıtı diye kullanılmadı;
bu turda tarihsel commit URL'si web aracıyla alınamadı. Yerel tarihsel kayıt korundu.
Hiçbir varlığa yeni izin belgesi uydurulmadı.

PrimeIcons 7.0.0 ve 126 fontun önceki MIT/OFL/Apache doğrulamaları aynen korunur.
`icons.json` dosya tabanlı fotoğraf envanterine dahil değildir; önceki MIT kaynağı,
IconService ve katalog korunmaktadır. Yeni lisans metni veya kök LICENSE üretilmedi.

### GitHub kaynak kapsamı ile production kapsamının ayrımı

`git ls-files` / `git ls-files --others --exclude-standard` incelemesinde 151 görselin
tamamı paylaşım adayıdır; gerçek staging/commit yoktur. `.gitignore` node_modules,
dist ve yerel inceleme kopyalarını dışlar; public altındaki kullanılmayan görselleri
dışlamaz. Repo'da tutulması ile arayüzde görüntülenmesi ayrı konudur.

Mevcut G03 build çıktısı salt okunur incelendi; build yeniden çalıştırılmadı:
150 public görseli dist'e aynı yollarla ve aynı hash'lerle kopyalanmış. Src sprite'ı
`dist/assets/flags_responsive-DbRDn7iy.png` olarak aynı hash ile bulunuyor. Dolayısıyla
**151 kaynak görselin tamamı production dağıtımına da giriyor**; kullanılmayan 36
public görsel tree-shaking ile kaybolmuyor. CSV gerçek dist kopyasının yolunu kaydeder.

Dist'teki toplam **152 görsel uzantılı dosyanın** fazladan biri
`assets/primeicons-Dr5RGzOO.svg` adlı **SVG fontudur**. Kurulu PrimeIcons 7.0.0
`fonts/primeicons.svg` dosyasıyla hash eşleşmesi doğrulandı. Daha önce doğrulanan
MIT font/ikon kapsamındadır; 151 belirsiz fotoğraf/illüstrasyonla karıştırılmadı.

### En küçük güvenli çözüm planı — yalnızca öneri

1. **Önce düşük etkili 36 aday için karar:** ek izin kaydı bulunabiliyorsa belgelemek;
   bulunamazsa tam liste + bağımlılık/geri alma kontrolüyle ayrı kaldırma onayı almak.
   Bu işlem tek başına kalan 115 dosyanın izin sorusunu kapatmaz. Şimdi silme yok.
2. **31 aktif ortak/hata/CSS dosyası:** izin kanıtını doğrulama öncelikli; olmazsa
   yalnızca gereken ortak varlığı izinli alternatifle değiştirme planı hazırlamak.
   Banner gibi işlevsiz tanıtım öğesinde ayrı onayla referans ve dosyayı kaldırma
   değerlendirilebilir. Tema/hata/flag kaynaklarını kıracak toplu silme önerilmez.
3. **84 demo dosyası:** yeni demo temizliği başlatmadan, öncelikle izin belgesini
   bulma veya ilgili varlığı izinli alternatifle değiştirme seçeneğini değerlendirmek.
   Kaldırma seçilecekse mevcut demo tüketicisinin bağımlılığı çözülmeden silinmez;
   bu, ayrı uygulama onayı ve sınırlı referans düzenlemesi gerektirir.
4. **Yayın kapısı:** repoda/dist'te tutulacak her sorunlu dosya için izin kanıtı,
   izinli değiştirme veya güvenli kapsam dışına alma kararı kapansın; gerekli
   bildirimler taşınsın. Yalnız ignore eklemek production kopyasını engellemez;
   yalnız sidebar saklamak da Git dağıtımını engellemez. Demo sayfası silmek veya
   her temizlik grubunu bitirmek başlı başına zorunlu değildir.

Tüm CSV satırlarında kullanıcı kararı **PENDING**. Yeni görsel indirme/üretme,
silme/taşıma, route/sidebar/CSS değişikliği, paket işlemi, backend/SQL erişimi,
migration ve Git add/commit/push yapılmadı. Uygulama değişmediği için test/build/
Chrome yeniden çalıştırılmadı; G03 sonuçları yeni test sonucu diye sunulmaz.

---

## Tarihsel kayıt — ADIM 31.4 ve ADIM 32

22 Kasım 2026. Bu inceleme hiçbir fotoğraf/SVG/banner/logo dosyasını silmez veya
değiştirmez; kaynak/izin durumunu ayrı tutar. [Lisans raporu](THIRD-PARTY-NOTICES.md),
[varlık raporu](ASSET-REVIEW.md), [görsel hakları envanteri](image-rights-inventory.csv)
ve [ayrı açık izin listesi](unverified-image-assets.csv) birlikte okunmalıdır.

## Sınıflandırma

Public demo/layout altındaki 149 görsele favicon ve global CSS bayrak sprite'ı
eklenerek **151 dosya** incelendi. CSV her dosyanın hash'ini, kaynak/JSON/sayfa
bağlantılarını ve önerilen güvenli kararı gösterir. Eski `image-page-usage.csv`
149 public demo/layout görselinin daha ayrıntılı bağımlılık kaydı olarak korunur.

| Kullanım | Dosya | Durum / öneri |
|---|---:|---|
| Ortak Sakai logo SVG'leri | 2 | Topbar/footer kullanır; özgün DataLens AI üretimi değildir. Kaynak/marka kullanımını belgeleyin veya onayla özgün logo hazırlayın. |
| PrimeBlocks banner'ları | 2 | Sidebar'da açık/koyu tema tanıtımı; temel analiz için gereksiz. Önce menü referansı onayla kaldırılmalı veya kaynak/marka izni doğrulanmalı. |
| Aktif tema önizlemeleri | 20 | Tema paneli kullanır; körlemesine silmek paneli bozar. Kaynağı belgeleyin veya mevcut temaları temsil eden özgün önizlemelerle onaylı değişim yapın. |
| Ortak NotFound görseli | 1 | 404 fallback kullanır; demo klasörünü topluca silmek bu akışı bozar. Koruma/özgün değiştirme birlikte düşünülmeli. |
| Favicon | 1 | index.html kullanır; kaynak/marka durumu doğrulanmalı veya özgün ikonla değiştirilmeli. |
| Global CSS bayrak sprite'ı | 1 | Demos.scss → flags.css başvurusu var; ana ekranlarda görünür kullanım bulunmadı. CSS bağımlılığı ayrılmadan silinmemeli. |
| Demo/yardımcı başvurusu bulunan diğer görseller | 88 | Ana analiz sayfalarında doğrudan ihtiyaç yok; bağlı demo rotalarıyla birlikte değerlendirin. |
| Statik başvurusu bulunmayan görseller | 36 | 12 fotoğraf + 24 tema önizlemesi. Yalnızca temizlik adayıdır; dinamik kullanım kontrolünden ve kullanıcı onayından sonra kaldırılabilir. |
| **Toplam** | **151** | Hiçbiri bu aşamada kaldırılmadı. |

Statik başvurusuz fotoğraflar `avatar/profile.jpg`, `nature/nature1.jpg`–`nature8.jpg`
ve `nature/nature10.jpg`–`nature12.jpg` olarak kaydedildi. Tema önizlemeleri
`public/layout/images/themes/` içindedir; kesin dosya adları CSV'de bulunur.

## Aktif ekranlarla ilişkisi

- Dashboard, CSV upload, kalite, istatistik, MAD ve PCA sayfaları doğrudan demo
  fotoğrafı import etmez. Grafikler kullanıcı verisinden Chart.js ile üretilir.
- Buna rağmen ortak topbar/sidebar/footer logo, banner ve tema paneli görsellerini
  kullanır. Temel ekranlar için **hiç üçüncü taraf görsel yoktur** denmemelidir.
- Avatarlar müşteri JSON'ları ve UI Kit table/misc; ürün fotoğrafları ProductService
  üzerinden CRUD/list/media/overlay/table sayfalarına bağlanır.
- Landing ve blocks resimleri `/landing` ve `/blocks`; auth illüstrasyonları
  login/access/error; timeline resimleri `/pages/timeline`; galleria/nature
  görselleri ağırlıklı olarak media demo sayfasındadır.
- Bir görsel JSON'da geçiyorsa dolaylı kullanım sayılır; ilgili servis artık
  çağrılmıyorsa bu bağlantı çalışma anında aktif olmayabilir. Statik tarama tek
  başına kullanılmama veya fiilen yüklenme garantisi değildir.

## Doğrulanmış ve belirsiz haklar

Sakai kaynak kaydı ve MIT metni korunur. Bu, repo kodunun genel lisans kanıtıdır.
Ancak bu turda 151 dosyanın her biri için özgün üretici, varsa fotoğrafçı/model
izni ve üçüncü taraf marka kullanım zinciri ayrı ayrı doğrulanamadı. Bu nedenle
dosyalar [unverified-image-assets.csv](unverified-image-assets.csv) içinde açıkça
listelenir. Dosyaların kesin izinsiz olduğu söylenmez; tüm ayrı görsel haklarının
kesin doğrulandığı da ileri sürülmez. Marka içeren SVG için kaynak MIT izni ile
markanın DataLens AI'yi desteklediği iddiası aynı şey değildir.

İkon çizim verisi içeren `public/demo/data/icons.json` bu 151 fotoğraf/marka
listesine dahil değildir: kendi MIT beyanı ve kayıtlı Sakai commit'iyle SHA-256
eşleşmesi önceki aşamada doğrulanmıştır. PrimeIcons 7.0.0 da ayrı MIT bildirimine
sahiptir. Font lisanslarının tamamlanması fotoğraf/SVG haklarını çözmez.

## Güvenli karar seçenekleri ve öncelik

1. **Yayın öncesi:** Tutulacak fotoğraf/marka/SVG için kaynak, hak sahibi ve yeniden
   dağıtım şartını belgelemek; gereken atıf metinlerini dosyalarla taşımak. Mevcut
   kayıtta bu zincir eksiktir; sırf Sakai'de bulunduğu için kesin izin varsayılmamalı.
2. **En az ürün etkisi:** Tanıtım banner'ları ve başvurusuz 36 dosya için hedefli
   kaldırma planı hazırlamak. Önce kod/menü/CSS referansları, sonra varlık dosyaları
   onayla ele alınmalı. Lisans sorusu çözülmeden otomatik silme yapılmaz.
3. **Aktif ortak görseller:** Sakai logosu/favicon/404 görseli için izin doğrulama
   veya özgün varlıkla değiştirme. Mevcut yerleşim, tema ve erişilebilir adlar korunmalı.
4. **Demo kapsamı:** Gereksiz demo rotaları ürün görünümünden ayrılacaksa onayla
   rota → veri servisi → JSON → görsel zinciri birlikte temizlenmeli; mevcut
   sayfalar dururken yalnızca dosyaları silmek doğru değildir.
5. **İsteğe bağlı:** Görsel kaynak manifesti ve yayın öncesi otomatik kontrolü
   CI'a taşımak. Bu aşamada yeni görsel, tasarım veya paket eklenmedi.

Bu seçeneklerin uygulanması ayrı kullanıcı onayı bekler. Bu tur yalnızca bildirim
ve inceleme belgeleri ekler; uygulamanın görünümünü değiştirmez.

## ADIM 32 — G01/G02 sonrası güncel öncelik

G01'de üç statik demo, G02'de Button demosu ve özel SCSS kaldırıldı. Bu işlemlerde
**hiçbir görsel kaldırılmadı**; bu rapordaki 151 görselin hash'leri G03 planlamasında
yeniden doğrulandı. Yukarıdaki dağılım hâlâ görsel envanterini anlatır; tüm demo
sayfalarının bugün yerinde olduğu anlamına gelmez.

[Güncel sayfa envanteri](STEP32-REMAINING-PAGES.csv) 23 kalan demoyu üç öncelik
sınıfına ayırır. 11 sayfada belirsiz görsel bağı vardır. Diğer sayfalar da ortak
layout/tema görsellerini kullanabilir. Sınıf A, kesin izinsizlik hükmü değil,
yayın öncesi izin/kaldırma/değiştirme kararının kapanması gereken kapsamdır.

Önerilen G03 yalnızca Input/Float Label/Invalid State sayfaları ve üç menü öğesidir.
Input'un flag placeholder ve harici fallback kullanımı envanterde belirtilir.
Table da placeholder/flag sınıflarını kullanır; sprite global CSS zincirindedir.
G03 önerisi hiçbir görseli, CSS'i, CountryService'i veya countries.json'u silmez.
Dolayısıyla G03'ün uygulanması görsel lisans konusunu tek başına kapatmayacaktır.

Aktif [30 korunan ortak/hata görseli](STEP32-PROTECTED-IMAGES.csv) ayrı yayın
kapsamıdır; otomatik silme önerilmez. Demo fotoğraflarının dosya/bağımlılık bazında
izin doğrulama veya onaylı kaldırma işiyle, bu aktif dosyaların izin doğrulama veya
özgün değiştirme işi birbirine karıştırılmamalıdır. Kullanılmayan public görseller
de Git/build'e girebilir; route gizlemek dosyanın dağıtımını durdurmaz.

Tüm demoları kaldırmak bir lisans zorunluluğu olarak sunulmaz. Yayın için tutulacak
varlıkların hak/bildirim kararları tamamlanınca, altı ürün ekranı ve test kapıları
sağlamken, isteğe bağlı demo temizliği durdurulabilir. Kesin öneri, geri alma ve
test kapısı [temizlik planının 9. bölümündedir](STEP32-CLEANUP-PLAN.md).
Bu tur yeni resmî lisans araştırması veya dosya silme yapılmadı.

## BR04 — güncel marka tüketicileri ve kaynak sayısı

27 Kasım 2026. İki onaylı PrimeBlocks banner'ı kaldırıldı; aktif tüketici
bulunmadı. Önceki IMG01 beşlisi de yoktur. 148 kaynak görsel kalır (144 önceki
üçüncü taraf dosya + 4 özgün BR02 varlığı). Eski iki Sakai logosu, üç hata logo
SVG'si ve eski favicon tutulur: uygulama referansları DataLens AI varyantlarına
geçti, ancak bu altı dosya public'de kaldığı için dağıtım kapsamından çıkmadı.
Hata illüstrasyonları, tema önizlemeleri, fontlar, ikon kataloğu ve Table sprite
korunur. Eski ve yeni tüketiciler karar CSV'sinde güncellendi; dosyaya özgü ayrı
üçüncü taraf görsel/marka hakları genel MIT köken kanıtıyla kesinleştirilmedi.
GitHub öncesi tutulacak belirsiz dosyalarda kanıt/izinli alternatif/çıkarma
kararları, gerekli bildirimler ve kaynak/dist kapsamı son kez kontrol edilmelidir.
Yeni demo temizliği başlatılmadı; kök LICENSE kararı kullanıcıya aittir.
