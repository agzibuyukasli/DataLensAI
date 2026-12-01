# ADIM 35 — Marka kimliği ve aktif ortak görsellerin çözüm planı

**Güncel durum — BR04 tamamlandı (27 Kasım 2026).** Aşağıdaki ilk tasarım/plan
bölümleri tarihsel kararlardır; güncel kapsam en sondaki BR04 kaydıdır. Frontend
187/187, production build, 24 temel Chrome kontrolü + 20 ek sayfa kontrolü başarılı.
320 px açık/koyu tema, sidebar, logo/favicon ve önceki yedi NotFound rotası geçti.
İki banner kaynak ve build'den çıkarıldı; diğer eski logo/favicon dosyaları tutuldu.


**Tarih: 27 Kasım 2026. Durum: yalnız analiz ve plan; uygulama onayı değildir.**

G01–G03 ve IMG01 korunur. nature1.jpg–nature5.jpg yoktur; 146 kaynak görsel
kalmıştır. Bu tur yalnız bu belge oluşturuldu. Görsel üretme/indirme, kaynak kodu,
layout, CSS, sidebar, route, JSON, font, paket veya lisans dosyası değişikliği yok.
Önceki test sonuçları yeni çalıştırma olarak sunulmaz.

İlgili kayıtlar: [görsel denetimi](IMAGE-LICENSE-REVIEW.md),
[151 dosyalık tarihsel karar CSV'si](STEP33-IMAGE-DECISIONS.csv),
[ADIM 34 çözüm planı](STEP34-ASSET-RESOLUTION-PLAN.md).
CSV'nin kaldırılan beş dosyayı içermesi, bu dosyaların bugün hâlâ var olduğu
anlamına gelmez; IMG01 yedeği/manifesti güncel uygulama sonucunu taşır.

## 1. Marka dosyaları ve gerçek tüketiciler

Aşağıdaki yollar `DataLensAI.Web/` köküne göredir. Dark/white adları arka planı
değil logonun mürekkep rengini anlatır: light temada koyu, diğer temalarda beyaz.

| Dosya | Mevcut biçim/ölçü | Bileşen ve görünür olduğu yer |
|---|---|---|
| `public/layout/images/logo-dark.svg` | SVG, viewBox 0 0 85 63 | `src/layout/AppTopbar.tsx:23`, `AppFooter.tsx:10`; ayrıca login `page.tsx:21`, landing `page.tsx:26,506`; açık temada |
| `public/layout/images/logo-white.svg` | SVG, viewBox 0 0 85 63 | Aynı tüketiciler; koyu/dim tema dalında |
| `public/layout/images/banner-primeblocks.png` | PNG, 422×230 | `src/layout/AppMenu.tsx:182–183`; sidebar'ın altındaki dış PrimeBlocks bağlantısı, açık tema |
| `public/layout/images/banner-primeblocks-dark.png` | PNG, 422×230 | Aynı koşullu kullanım; koyu/dim tema |
| `public/favicon.ico` | **Uzantısı ICO, gerçek içerik PNG 32×32** | `index.html:7`; tarayıcı sekmesi/yer imi, route bağımsız |

Logo/header/footer ortak `src/layout/layout.tsx` içindedir; dashboard, upload,
kalite, istatistik, MAD ve PCA ekranlarında ve kalan `(main)` demo sayfalarında
kullanılır. `src/layout/AppSidebar.tsx` yalnız AppMenu döndürür: sidebar içinde
ayrı bir Sakai logo bileşeni yoktur. "Sidebar logosu eklemek" yeni bir yerleşim
kararıdır; mevcut düzeni korumak için şimdi önerilmiyor. Mobilde üstte ortalanan
logo AppTopbar'a aittir; sidebar'ın parçası değildir.

### Header ölçüleri ve mobil sınır

AppTopbar img nitelikleri 47.22×35 px olsa da `_topbar.scss` içindeki
`.layout-topbar-logo img` yüksekliği **2.5rem** olarak uygulanır; gerçek kutu yalnız
HTML niteliklerinden çıkarılmamalıdır. Logo bağlantısı masaüstünde 300 px genişlikte,
991 px altındaysa width:auto ve ortadaki flex sırasındadır. Yeni ad daha uzun
olduğu için 320/390 px ekranlarda menü ve profil düğmeleriyle birlikte ölçülmelidir.
Footer img yüksekliği 20 px; login logo alanı `w-6rem`, landing logo yüksekliği
50 px'tir. Bu tur hiçbir ölçü/stil değiştirilmedi.

## 2. Kullanıcıya görünen markalar ve mevcut DataLens AI metinleri

| Yer | Şu anki durum | Planlanan yaklaşım |
|---|---|---|
| Altı temel ekranın header'ı | Sakai sembolü + **SAKAI** (`AppTopbar.tsx:24`) | Ürün adı DataLens AI; özgün sembole ayrı onayla geçiş |
| Footer | Sakai sembolü + **by PrimeReact** | Ürün sahipliğini DataLens AI olarak ifade etmek; teknoloji atfı korunacaksa "Arayüz: PrimeReact / Sakai" gibi açık bir anlam; lisans bildirimleri her durumda korunur |
| Sidebar | **DataLens AI** grup başlığı; ayrıca **Prime Blocks**, Free Blocks/All Blocks ve tema koşullu banner | DataLens AI grup başlığı kalır. Banner görseli ve tanıtım bağlantısı için ayrı küçük kaldırma önerisi; demo sayfası veya diğer menü öğeleri kendiliğinden kapsamına girmez |
| Browser title | **DataLens AI \| Sakai** | Ürün odaklı başlık: "DataLens AI — Veri Analizi" |
| Meta description | "DataLens AI frontend — Sakai React template on Vite" | Türkçe ürün açıklaması; şablon kökeni kaynak/lisans belgelerinde kalır |
| Dashboard h1 | **DataLens AI — Veri Analizi ve Anomali Tespit Platformu** | Korunur |
| API bağlantı kartı | "DataLens AI API bağlantısı başarılı." | Korunur; marka çalışması API sözleşmesini değiştirmez |
| `/landing` | Sakai sembolü ve iki **SAKAI** metni, üst/alt bölümler | Yeni ortak logo dosyalarıyla yalnız header'ı değiştirip burada tutarsızlık yaratılmamalı; daha sonraki tam tüketici geçişine dahil edilmeli |
| `/auth/login` | Sakai logosu; Isabel avatarı ve "Welcome, Isabel!" demo metni | Bu gerçek kimlik doğrulama ekranı değildir. Logo geçişinde yalnız marka varlığı; avatar/metin yeni bir kapsam kararı olmadan değiştirilmez |
| `/auth/access`, `/auth/error`, NotFound | Renkli Sakai sembolleri ve iki hata illüstrasyonu | Semboller ve illüstrasyonlar ayrı ele alınır; sayfalar/route fallback'leri korunur |
| `/documentation` ve dış kaynak bağlantıları | "Sakai React — Vite adaptation", resmî Sakai/MIT linki | Doğru teknik kaynak atfı olarak korunabilir; ürün logosuyla aynı şey değildir |
| Tema seçicisi | Tema önizlemeleri ve Lara/Bootstrap/Material vb. adlar | Aynen korunur; yanlış biçimde DataLens AI'ye ait tasarımlarmış gibi yeniden adlandırılmaz |

`alt="Sakai logo"` metinleri login ve hata sayfalarında; `alt="Sakai Logo"`
landing'de mevcut. Bunlar normal görünümde yazı olarak gösterilmez, erişilebilir
ad/fallback metnidir; yeni logo geçişinde ayrıca güncellenmelidir. Marka görselini
değiştirmek alt metni kendiliğinden değiştirmez. Header'ın mevcut alt="logo"
değeri de ürün adı içeren erişilebilir ada dönüştürülebilir.

DataLens AI adı ayrıca `src/features/dashboard/dashboard-content.ts` içindeki
beş gerçek özellik anlatımıyla tutarlıdır. Bu plan yeni özellik, kalıcı analiz
geçmişi veya gerçek login varmış gibi bir marka vaadi eklemez. MAD istatistiksel,
PCA ML.NET tabanlıdır; ikisi aynı öğrenen model gibi tanıtılmaz.

## 3. Önerilen marka kimliği ve özgün logo tasarım brief'i

**Ad:** DataLens AI. Yazım her yerde bu biçimde; "AI" gizlenmez veya ayrı ürün
gibi ayrıştırılmaz. **Kısa açıklama:** "CSV analizi ve anomali keşfi".
Mevcut uzun dashboard başlığı korunabilir; küçük logonun içine slogan sıkıştırılmaz.

**Sembol fikri:** asimetrik, köşeleri yumuşatılmış küçük bir veri penceresi içinde
iki hizalı veri çizgisi ve bunlardan bilinçli olarak ayrılan tek bir vurgu noktası.
Pencere "lens/inceleme", çizgiler veri yapısı, tek nokta örüntü/anomali keşfi
çağrışımı verir. İlk eskizde en fazla 3–4 geometrik öğe ve net negatif alan olmalı.
Hazır büyüteç/robot/beyin ikonu kopyalanmaz; Sakai'nin göz/halkalı işaretinin
konturu ve başka markaların logoları referans alınmaz. Özgün geometri tasarım
sürecinde belgelenecek; bu brief tek başına tescil veya benzerlik araştırması değildir.

**Biçim kuralları:**

- Ana sembol kare viewBox 0 0 32 32; güvenli boşluk yaklaşık 3–4 birim.
- 16 px favicon için ayrı optik sadeleştirme: iki veri öğesi + tek vurgu; ince
  çizgi, küçük metin, gölge, fotoğraf veya karmaşık gradient yok.
- 16/20/24/32/40 px örnek boyutlarda tanınabilirlik kontrolü; çizgi varsa 32 birimde
  yaklaşık 2 birim ve ölçeklenebilir, yuvarlatılmış uçlar.
- Açık tema için koyu mürekkep, koyu tema için açık mürekkep varyantı; tek renk
  kullanımında da anlam korunur. Renk tek ayırt edici olmamalı.
- Önerilen palet: koyu lacivert `#0F172A`, açık yüzey `#F8FAFC`, indigo vurgu
  `#6366F1`; küçük boyutta gerekirse yalnız tek renk. Bunlar tasarım önerisidir;
  tüm 56 tema CSS'inin primary rengini değiştirme yetkisi değildir. Sembolün
  mevcut tema yüzeyleri üzerinde kontrastı uygulama öncesi kontrol edilecek.
- Metin, mevcut lisanslı arayüz fontunu miras alan "DataLens AI" yazısı olarak
  kalabilir. Yeni font/paket gerekmez; PNG içine metin gömmek zorunlu değildir.
- SVG'ler self-contained olmalı: script, harici URL, font yükleme, base64 fotoğraf
  veya başka markadan path kopyası yok. Sadece ürünün özgün geometrisi.
- Görsel ve yanında aynı ürün metni varsa çift anonsu engelleyen alt/aria kararı
  alınmalı; tek başına bağlantı olan sembolün erişilebilir adı DataLens AI olmalı.

**Bu aşamada eskiz, SVG, raster görsel veya favicon üretilmedi.** Tasarım onayı
ile uygulama onayı ayrı kapılardır. Yeni dosyaların kökeni/üretim yöntemi ve telif
kararı kayıt altına alınmalı; üçüncü taraf bildirimleri kaldırılmamalıdır.

## 4. Gerekli çıktı seti — yalnız gelecek uygulama için öneri

Yeni dosya yolları öneridir; bugün oluşturulmadılar.

| Kullanım | Format / önerilen kaynak | Çıktı veya görüntüleme ölçüsü |
|---|---|---|
| Açık arka plan sembolü | `public/branding/datalens-mark-dark.svg` | Kare 32×32 viewBox; header 24–40 px, footer 20 px |
| Koyu arka plan sembolü | `public/branding/datalens-mark-light.svg` | Aynı geometri/viewBox; yalnız mürekkep değişir |
| Sidebar (gelecekte gerekirse) | Aynı iki sembol, yeni bir kopya değil | 24–32 px; şu anda sidebar'a yeni alan eklemek önerilmiyor |
| Browser favicon | Gerçek ICO, `public/favicon.ico` | 16×16, 32×32, 48×48 katmanları; içerik gerçekten ICO olmalı |
| Modern favicon, isteğe bağlı | `public/branding/favicon.svg` | Kare 32×32; light/dark desteği ve MIME/browser davranışı doğrulanmalı |
| PNG favicon, isteğe bağlı | `public/branding/favicon-32.png` | Gerçek PNG 32×32; ICO adıyla kaydedilmemeli |
| Yatay imza, yalnız ihtiyaç varsa | `public/branding/datalens-horizontal-dark.svg` ve light varyantı | Oran yaklaşık 4:1, örneğin viewBox 0 0 256 64; 160–220 px gösterim; header'da ayrıca HTML ürün adı varsa birlikte kullanılmaz |
| Portföy/README, isteğe bağlı | Yatay SVG veya onaylı PNG dışa aktarımı | Örneğin PNG 1024×256; web runtime için zorunlu değil |

Önce sembol + mevcut HTML ürün adı yeterlidir. Apple-touch 180×180, 192/512 PWA
ikonları ve web manifest bugün gerekmiyor; uygulamada olmayan PWA özelliği bu
marka işiyle eklenmeyecek. Raster/ICO dışa aktarımı için sonradan gereksiz npm
paketi kurmak varsayılan çözüm değildir.

## 5. Gerçekten değiştirilmesi önerilenler ve korunacaklar

| Öncelik | Kapsam | En düşük riskli karar |
|---|---|---|
| P1 — ürün kimliği | Header SAKAI metni, title/meta açıklaması | DataLens AI metinleriyle tutarlı hale getirme; görsel üretmeden önce küçük bir metin grubu mümkün |
| P1 — görsel kimlik | 2 ana Sakai logosu + favicon | Özgün tasarım onayından sonra yeni isimli marka dosyaları ve tüm tüketiciler için planlı geçiş. Eski iki logoyu yerinde değiştirmek login/landing/footer'ı da anında etkiler; dar kapsamı gizlice genişletmemek için yeni dosya yolları tercih edilir |
| P1 — gereksiz tanıtım | 2 PrimeBlocks banner görseli + yalnız alt tanıtım Link'i | Yeni bir banner tasarlamak gerekmez. Ayrı onayla yalnız tanıtım bloğunu ve sonra tüketicisi kalmayan iki PNG'yi kaldırmak en küçük ürün etkisidir; Prime Blocks menü grubu veya demo sayfası otomatik silinmez |
| P2 — ortak metin | Footer "by PrimeReact" | Ürünün üçüncü taraf tarafından yapıldığı izlenimini azaltan doğru ürün/teknoloji metni; kaynak telifleri aynen korunur |
| P2 — hata markaları | logo-orange.svg, logo-error.svg, logo-blue.svg | Aynı DataLens sembolünün tema/yüzeyle uyumlu kullanımı; üç hata sayfası ve NotFound akışı korunur |
| P2 — hata illüstrasyonları | access/asset-access.svg, error/asset-error.svg | Marka sembolünden ayrı izin konusudur. Köken/izin kanıtıyla koruma veya ayrı onaylı özgün sade illüstrasyon; ilk marka grubuna eklenmez |
| Korunur | 20 aktif tema önizlemesi + tema seçici | Şimdi değiştirilmez. Sakai markasını değiştirmek bunların lisans durumunu çözmüş sayılmaz |
| Korunur | flags_responsive.png + flags.css + flag_placeholder.png | Table'ın ülke/bayrak gösterimi; logo değildir. Marka işi içinde silme/değiştirme yok |
| Korunur | PrimeIcons 7.0.0, icons.json, IconService, 126 font ve tüm lisans/telif metinleri | İşlev ve önceki kanıtlar aynen korunur |

Bir varlığın değiştirilmesi ürün kimliği için öneriliyor diye kesin izinsiz olduğu
iddia edilmez. ADIM 34 köken eşleşmesi güçlü kanıttır; ayrı marka/görsel hakları
belirsizliği açıkça korunur. Yeni logoya geçiş, başka demo fotoğraflarının veya
tema önizlemelerinin izin sorununu otomatik çözmez.

### Hata sayfaları ve sprite — özel kontrol

`public/demo/images/access/logo-orange.svg` ve `error/logo-error.svg` viewBox
82×61; `notfound/logo-blue.svg` 54×40. Bunlar mevcut Sakai sembolünün renkli
varyantlarıdır. `access/asset-access.svg` 440×316, `error/asset-error.svg` 442×240
ise daha büyük illüstrasyonlardır. Üç logo ve iki illüstrasyon tek dosya ailesi
gibi topluca değiştirilmemeli. Hata rotaları `/auth/access`, `/auth/error`,
`/pages/notfound` ve bilinmeyen yolların fallback'i ayrı ayrı doğrulanmalıdır.

Bayrak sprite'ı **44×7290 PNG**; `.flag-{ülke kodu}` sınıfları konum seçer.
`main.tsx → Demos.scss → flags.css → url(flags_responsive.png)` zinciri globaldir.
Table'daki `flag_placeholder.png` temel img üzerinde CSS sprite'ı
gösterir. Logo/fav değiştirmek bu yolu etkilemez; marka planı sprite/ülke
verilerini kapsamına almaz.

## 6. İlk en küçük güvenli uygulama önerisi: BR01 — iki dosyalık metin kimliği

**Henüz uygulanmadı; ayrı kullanıcı onayı gerekir.** Özgün logo üretilmeden
mevcut geometriyi veya altı ekranın yerleşimini değiştirmeyen başlangıç:

1. `src/layout/AppTopbar.tsx`: yalnız görünen SAKAI yazısını DataLens AI yap.
   Menü/profil düğmelerini, logo img yolunu, ölçüleri, ref'leri ve navigasyonu koru.
2. `index.html`: yalnız title ve meta description'ı ürün metniyle güncelle.
   Öneri title: "DataLens AI — Veri Analizi"; açıklama: "CSV dosyalarında veri
   kalitesi, istatistiksel analiz ve anomali adaylarını inceleyin." Favicon linki,
   script, theme-css, lang veya başka metadata bu grubun kapsamına otomatik girmez.

Bu bir **geçiş adımıdır**: Sakai sembolü, footer, landing/login ve PrimeBlocks
banner'ları bu gruptan sonra hâlâ görünebilir. Tam marka dönüşümü veya lisans
çözümü tamamlandı diye sunulmamalı. İki dosya yerine daha kapsamlı logo işi
istenirse önce tasarım brief'i onaylanmalı; BR01 kapsamı sessizce genişletilmez.

### Sonraki, ayrı onaylanacak marka kapsamları

- **BR02 tasarım/çıktı kararı:** özgün sembolün light/dark varyantı ve doğru favicon
  setini onayla; üretim yöntemi ve kaynak kaydını belirle. Bu belge üretim yetkisi değil.
- **BR03 tüketici geçişi:** onaylı yeni varlıkları header/footer/login/landing ve
  uygun hata logo tüketicilerine eksiksiz eşle. Her varyant, alt metin, ölçü ve
  tema dalı için kesin dosya listesi hazırlanmalı. Demo sayfaları silinmez.
- **BR04 tanıtım bloğu:** yalnız PrimeBlocks banner Link'i ve iki PNG için ayrı
  karar. Marka geçişinden bağımsız uygulanabilir; yeni demo temizliği değildir.
- Eski görseller artık tüketilmese de public'de kalırsa Git ve dist'e girmeye
  devam eder. Dosya kaldırma ayrı açık liste/onay gerektirir; sadece referansı
  değiştirmek dağıtım kapsamını kapatmaz. Tema önizlemelerine geçilmez.

Bu sıra tüm grupları otomatik uygulama planı değildir. Yalnız onaylanan küçük
kapsam uygulanır ve sonucu kullanıcıya sunulduktan sonra durulur.

## 7. Test, build ve Chrome etkisi

Mevcut 187 frontend testi ağırlıklı API istemcisi/sözleşme ve görünüm yardımcıları
üzerinedir; test kaynaklarında logo dosyası/SAKAI/PrimeBlocks metni için doğrudan
assertion bulunmadı. Bu, marka değişikliğinin otomatik olarak güvenli olduğu
anlamına gelmez; responsive ve erişilebilirlik doğrulaması ayrıca gerekir.

Onaydan sonraki her uygulama grubunda:

1. `npm --prefix DataLensAI.Web test` ve `npm --prefix DataLensAI.Web run build`.
   API/analiz test sözleşmesi değişmez; kozmetik değişiklik için mevcut testleri
   sırf yeni metni kabul ettirmek amacıyla zayıflatma. Paket ekleme yok.
2. Gerçek Chrome: dashboard + beş özellik × açık/koyu × masaüstü/mobil = **24**
   temel kontrol; sidebar altı bağlantı, menü aç/kapa ve API sağlık kartı.
3. Header'ı ayrıca 320/390 px ve yüzde 200 zoom'da kontrol et: DataLens AI metni
   kırpılmamalı, menü/profil düğmelerine binmemeli, yatay taşma olmamalı. CSS
   ihtiyacı doğarsa mevcut dar grubu genişletmeden dur ve ayrı plan/onay iste.
4. Logo tüketicileri değiştiyse footer, `/auth/login`, `/landing` üst/alt marka
   alanları ve üç hata sayfasını da aç. Login gerçek auth testi değildir; formu
   backend'e göndermek gerekmez. Yeni alt metinleri ve logo bağlantısının ana
   sayfaya dönüşünü kontrol et.
5. Yeni favicon onaylandıysa içerik imzası/ölçüler, MIME, title, sekme ve önbellek
   davranışını taze Chrome profilinde doğrula. `.ico` uzantısıyla PNG üretilmesin.
6. 20 aktif tema önizlemesi, Table flag/sprite, ikon kataloğu/fontlar ve Nature9
   gibi kalan görseller 404 vermemeli. G01–G03'ün yedi rotası NotFound, IMG01'in
   beş JPG'si yok olarak kalmalı. Kaldırılmış görsellerin JPEG yerine SPA HTML
   döndürmesi, görsellerin geri geldiği anlamına gelmez.
7. Chrome API mock kuralı yalnız `http://localhost:5108/api/*`; handler origin
   ve `/api/` yolunu kontrol eder. `/src/api/` modüllerini engelleyen geniş kural
   kullanılmaz. Backend/SQL çalıştırılmaz; health yalnız tarayıcıda simüle edilir.
8. JS hataları, başarısız kaynak istekleri, eksik img/font, theme contrast ve
   beklenmeyen ağ erişimleri raporlanır. İstenirse anlamlı erişilebilirlik kontrolleri
   eklenebilir; uygulama yapmadan yeni paket/test altyapısı kurulmaz.

## 8. Yedek, hash ve geri alma planı

Bu planlama turunun paylaşım adayları `.local/step35-baseline.json` altında
SHA-256 ile kaydedildi; bu, gizli config kopyası değil yalnız aday dosya hash listesidir.
Gerçek uygulamadan önce ilgili grubun güncel hâli yeniden yedeklenmelidir.

- **BR01** için yalnız AppTopbar.tsx ve index.html byte yedeği, örneğin ignore
  edilen `.local/step35-br01/backup/` altında. Mevcut dosya ve yedek hash'leri
  eşleşmeden uygulama yok; absolute/gerçek yollar çalışma alanı içinde doğrulanır.
- Onaylı görsel grubunda değişecek eski varlıklar/tüketiciler ayrı kayda alınır;
  yeni üretilecek dosyalar için "önceden yoktu" kaydı tutulur. Tüm asset dizinini
  toplu kopyalamak veya eski G01/G02/G03 yedeğini geri döndürmek yok.
- Her mutasyondan sonra oluşan yeni hash kaydedilir. Hata halinde yalnız o grubun
  dosyaları geri yüklenir; mevcut dosyanın hash'i artık bizim sürümümüz değilse
  kullanıcı değişikliğinin üzerine yazılmadan durulur. Yeni dosyalar yalnız grubun
  ürettiği hash'te ise ve yalnız onaylı kapsamda geri alınabilir.
- G01–G03'ün yedi sayfası, Button SCSS ve IMG01'in beş JPG'si yok kalmalı. Diğer
  146 kaynak görsel, CountryService/countries.json, font/ikon/lisans dosyaları,
  paketler, backend ve ilgisiz kullanıcı dosyaları hash ile korunmalı.
- Build çıktısı türetilmiştir; geri almadan sonra gerektiğinde yalnız frontend
  build tekrar üretilir. Gerçek kullanıcı süreçleri kapatılmaz; sadece bu kontrol
  için başlatılmış süreçler kapatılabilir. Git reset/add/commit/push ve SQL yok.

## 9. Bu turun sonucu ve durak

Yalnız `docs/STEP35-BRANDING-PLAN.md` oluşturuldu. Uygulama kodu, marka varlıkları,
fontlar, paketler ve lisans metinleri değiştirilmedi. Logo/fav üretimi yapılmadı.
Test/build/Chrome yeniden çalıştırılmadı; son başarılı 187 test ve 24 Chrome
kontrolü IMG01 aşamasına aittir. Kaynak marka varlıklarının izin durumu bu metin
planıyla kapatılmış sayılmaz.

**Beklenen karar:** tasarım yönü ve/veya yalnız iki dosyalık BR01 metin kimliği
grubu için açık onay. Onay gelmeden hiçbir uygulama değişikliği yapılmayacak.

## Güncel uygulama kaydı — BR04 (27 Kasım 2026)

Bu bölüm eski öneri/grup adlarının önüne geçer. BR01 metin, BR02 özgün header
logo/favicon, BR03 yalnız sidebar tanıtım bloğu olarak tamamlandı. Kullanıcının
BR04 onayıyla footer, login, landing ve üç hata sayfası BR02 logo varyantlarına
geçti. Footer DataLens AI adını ve görünür by PrimeReact atfını birlikte korur;
kaynak Sakai/PrimeReact lisans ve telif metinleri değiştirilmedi. Landing marka
metninin mobil sağ boşluğu mevcut PrimeFlex sınıflarıyla uyumlandı; menüler ve
sayfa işlevleri değişmedi. Hata illüstrasyonları ve stilleri aynı kaldı.

İki PrimeBlocks banner PNG'si kaynak/CSS/JSON/dinamik tüketici taraması ve ayrı
SHA-256 yedeklerinden sonra kaldırıldı. Başka görsel silinmedi. Eski iki Sakai
logosu, üç renkli hata logosu ve eski favicon altı legacy dosya olarak tutulur;
aktif tüketicileri yoktur ama public nedeniyle Git/build dağıtımına girebilirler.
Prime Blocks menü öğeleri önceki kapsam kararıyla korunur; bunlar kaldırılmış
reklam bloğu değildir. Teknik PrimeReact adları ve Documentation'daki Sakai
kaynak/uyarlama atıfları korunur. Yeni telif yılı/sahipliği veya LICENSE eklenmedi.

Güncel kaynak görsel sayısı 148: eski üçüncü taraf dosyalardan 144, özgün BR02
varlıklarından 4. Eski IMG01 beşlisi ve BR04 banner ikilisi envanterde tarihsel
kayıt olarak işaretlidir. Güncel CSV durumunu fs/currentState alanıyla okuyun;
eski 151 satırlık lisans araştırması her dosyanın bugün varlığını iddia etmez.
Doğrulama sonucu .local/step35-br04 altında kayıtlanır; bu değişiklik yalnız BR04
kapsamındadır. Sonraki görsel silme veya marka grubu otomatik başlatılmaz.
