# ADIM 31.1–31.4 — Font, ikon ve Sakai varlık envanteri

> **ADIM 31.4:** 126 fontun tam lisans/telif bildirimleri eklendi;
> [sürüm grupları](licenses/README.md), [font eşlemesi](font-license-map.csv)
> ve [151 görselin hakları](IMAGE-LICENSE-REVIEW.md) güncellendi. Font/görsel
> binary'leri ve uygulama kodu değişmedi. Yeni 14 dağıtım bildirimiyle envanter
> 673'ten **687 dosyaya** çıktı; 31.3 sayıları aşağıda tarihsel bağlamıyla korunur.

> **Güncel durum — ADIM 31.3:** PrimeIcons 7.0.0 MIT'ye doğrulanmış geçiş
> tamamlandı. Paket dışındaki ikon sınıfları, demo varlıkları ve tema fontları
> korundu. Önceki 716 dosyalık envanter, yeni paket ve MIT bildirimiyle 673 oldu.
> [Geçiş sonucu](THIRD-PARTY-NOTICES.md) ve bu dosyanın sonundaki doğrulama kaydı günceldir.

> ADIM 31.2 ek planı: [ikon/varlık geçişi](ICON-ASSET-TRANSITION-PLAN.md),
> [396 sabit glyph başvurusunun yerleri](primeicons-occurrences.csv),
> [93 sınıfın eşleme tablosu](primeicons-mapping-plan.csv) ve
> [149 görselin sayfa ilişkisi](image-page-usage.csv).

22 Kasım 2026. [Lisans değerlendirmesi](THIRD-PARTY-NOTICES.md) ve bu rapor birlikte
okunmalıdır. ADIM 31.1/31.2 inceleme, ADIM 31.3 onaylı PrimeIcons paket geçişidir.
Frontend/backend bileşen kodu ve mevcut public/demo/font dosyaları değiştirilmedi;
yalnızca yeni PrimeIcons MIT dağıtım bildirimi public dizinine eklendi.

## Yöntem ve kanıt sınırı

`public/`, `src/styles/` altındaki binary varlıklar ve kurulu PrimeIcons font/SVG
dosyaları listelendi. Her dosya için yol, boyut ve SHA-256 ile kaynak/JSON
başvuruları [asset-inventory.csv](asset-inventory.csv) içinde kaydedildi. PrimeIcons
paket içeriği Git dışında kalır; listede bulunması Git'e ekleneceği anlamına gelmez.

Kaynaklarda sabit URL ve dosya adı arandı; AppConfig tema seçenekleri ve ortak
layout'un dinamik logo/banner yolları ayrıca incelendi. JSON içindeki dosya adı
bağlantıları dolaylı kanıt sayıldı. Statik arama, kullanılmama veya çalışma anında
yüklenme için kesin kanıt değildir; tarayıcı ağ kaydı bu aşamada alınmadı.
Kaynakta geçen ama artık çağrılmayan demo servisi de dosyayı işaretleyebilir.

ADIM 31.2'de ikon kataloğunun çizim verisi de incelendi: `public/demo/data/icons.json`
261 ad ve 554 vektör path kaydı içerir. Metadata MIT beyan eder; dosya kaydedilmiş
resmî Sakai commit'iyle SHA-256 eşleşmiştir. Bu doğrudan kopyalanmış eski MIT
katalog verisidir; yalnızca ad listesi veya 8.0.2 paketinden alınmış veri sayılmamalıdır.

## Sayılar

| Kapsam | Dosya sayısı |
|---|---:|
| `public/demo/` | 122: 21 JSON + 101 görsel |
| `public/layout/` | 48 görsel; logo, banner ve tema önizlemeleri |
| `public/themes/` | 182: 56 CSS + 126 font |
| `public/favicon.ico` | 1 |
| `src/styles/demo/flags/flags_responsive.png` | 1 |
| Kurulu PrimeIcons fontları | 5: EOT, SVG font, TTF, WOFF, WOFF2 |
| Kurulu PrimeIcons 7.0.0 `raw-svg/` | 313 SVG |
| Public üçüncü taraf bildirimleri | 15 TXT; 1 PrimeIcons + 14 font lisans/telif |
| **Güncel toplam envanter** | **687** |

Türlere göre toplam: 340 SVG (313 ham ikon + 1 ikon fontu + 26 public SVG),
49 PNG, 75 JPG, 1 ICO, 80 WOFF2, 48 WOFF, 1 EOT, 1 TTF, 56 CSS, 21 JSON.
Ek olarak 15 lisans/telif TXT bildirimi vardır. Bu sayılar font ailesi/glyph sayısı değil,
dosya sayısıdır. Azalan 44 ham SVG kurulu npm paketinin sürüm farkıdır; mevcut
demo/public kaynak varlığı silinmedi. Yeni bildirimle net fark -43 dosyadır.

## DataLens AI ekranlarında kullanılanlar

| Varlık | Kullanım kanıtı | Lisans / sonuç |
|---|---|---|
| PrimeIcons CSS ve fontu | `src/main.tsx` CSS importu; dashboard özellikleri, sidebar, dosya/analiz düğmeleri; [ikon kullanımları](icon-usage.csv) | Kurulu **7.0.0 MIT**; gerçek tarball/registry/resmî tag ve Chrome doğrulaması geçti. |
| Varsayılan Inter Variable | `index.html` -> `lara-light-indigo/theme.css` -> iki InterVariable WOFF2; `layoutcontext.tsx` varsayılanı | Font metadata OFL 1.1; tam bildirimler taşınmalı. |
| Sakai koyu/açık logo SVG'leri | `AppTopbar.tsx`, `AppFooter.tsx` dinamik `logo-dark.svg` / `logo-white.svg` | Sakai MIT kaydı korunmalı; PrimeTek markası DataLens AI'nin özgün logosu diye sunulmamalı. |
| İki PrimeBlocks banner PNG'si | `AppMenu.tsx` tema bazlı ortak sidebar banner'ı | Ortak ekranda hâlâ görünür; ürün işlevine katkısı yok. Kaynak/marka incelemesi veya onaylı kaldırma adayı. |
| 20 tema önizleme görseli | `AppConfig.tsx`; bazıları MD/MDC seçeneklerinde yeniden kullanılır | Sakai kaynak varlıkları; özgün marka izlenimi verilmemeli. |
| 24 seçilebilir tema ve fontları | `AppConfig.tsx` `_changeTheme` çağrıları; 116 dosya | Seçili temada kullanılan Inter/Lato/Poppins/Roboto kendi font lisansına tabidir. |
| Favicon | `index.html` | Şablon kökenli; kimliği özgün DataLens AI varlığı olarak doğrulanmadı. |
| Bayrak sprite'ı / demo CSS | `main.tsx` -> `Demos.scss` -> `flags.css` | Global CSS'de tanımlı; ana analizlerde görünür kullanım bulunmadı. Sakai kaynak bildirimi korunmalı; silmek için import bağımlılığı incelenmeli. |

Altı ana sayfa (dashboard, upload, kalite, istatistik, MAD, PCA) doğrudan demo
fotoğrafı import etmez. Grafikler Chart.js/PrimeReact ile üretilir; hazır analiz
görseli değildir. Bu, ortak layout'ta hiç üçüncü taraf görsel olmadığı anlamına gelmez.
404 ekranı ve bazı yardımcı sayfalar da ayrı SVG'ler kullanır; demo temizliğinde
çalışan NotFound yönlendirmesi korunmalıdır.

Tema aileleri: Lara, Soho, Viva, Bootstrap4, MD, MDC. Lara Inter;
Soho Lato; Viva Poppins; MD/MDC Roboto kullanır. Bootstrap4 CSS'i sistem font
yığını kullanır; aile adının geçmesi yerel font dosyası yüklendiği anlamına gelmez.
MD ailesindeki CSS/font ilişkileri
dosya bazında envanterden kontrol edilmelidir. Seçilmeyen Mira/Nano vb. fontları
da şu anda `public/` içinde dağıtıma dahildir.

## Yalnızca demo/yardımcı kullanım veya başvurusuz adaylar

[unused-asset-candidates.csv](unused-asset-candidates.csv) ayrı bir **aday listesidir**:

- **45 statik başvurusu bulunmayan dosya:** 9 JSON, 12 demo fotoğrafı, 24 tema önizlemesi.
- **66 dosya / 32 tema:** mevcut panelde sunulmayan temalar ve ilgili fontları.
  Tema adıyla dışarıdan/dinamik seçim ihtimali inceleme sınırıdır.
- **313 PrimeIcons 7 ham SVG:** projede ayrı SVG importu bulunmadı. Paket içeriğidir,
  Git'te değildir; sırf kullanılmıyor diye node_modules elle budanmamalı.

Ayrıca **101 dosya** kaynak/JSON üzerinden demo veya yardımcı başvurusu taşır;
DataLens AI'nin altı ana ekranı için doğrudan ürün gereksinimi değildir. Bunları
bağlı demo sayfaları dururken topluca kaldırmak doğru olmaz.

Doğrudan kaynak başvurusu bulunmayan JSON adayları:

```text
public/demo/data/chat.json
public/demo/data/customers-small.json
public/demo/data/file-management.json
public/demo/data/mail.json
public/demo/data/members.json
public/demo/data/products-mixed.json
public/demo/data/products-orders.json
public/demo/data/scheduleevents.json
public/demo/data/tasks.json
```

Fotoğraf adayları `avatar/profile.jpg`, `nature/nature1.jpg`–`nature8.jpg`,
`nature/nature10.jpg`–`nature12.jpg` olarak tespit edildi. Diğer avatar/product/
galleria/nature görselleri kaynak veya JSON dolaylı başvurusu taşıyabilir.
Dosya başvurusu olması lisans iznini kanıtlamaz; başvuru olmaması da tek başına
silme güvenliğini kanıtlamaz.

## Öncelik sırasıyla öneriler ve dayanakları

| Öneri | Neden / dayanak | Bu turdaki işlem |
|---|---|---|
| PrimeIcons özel lisans belirsizliğini çözmek | 8.0.2 tarihsel lisansı; gerçek 7.0.0 tarball MIT ve resmî tag doğrulaması | **ADIM 31.3'te 7.0.0 MIT'ye gerçek geçişle tamamlandı.** |
| Tutulan 126 font için tam lisans/telif bildirimleri hazırlamak | SHA-256 eşleşmesi + name tablosu; OFL §2/5 ve Apache §4 | Aile/sürüm netleşti; font veya lisans dosyası bu turda değiştirilmedi. |
| Demo fotoğrafları için izin zinciri; bulunamazsa onayla kaldırma/değiştirme | Dosyalarda fotoğrafçı/ayrı izin belgesi bulunmadı; Sakai MIT tek başına marka/model/fotoğraf kaynağı sorusunu çözmez | Belirsiz; hiçbir görsel silinmedi. |
| Önce PrimeBlocks banner'larını ve demo menülerini ürün görünümünden ayırmak | `AppMenu.tsx` görünür tanıtım referansı; işlevsel DataLens gereksinimi yok | İsteğe bağlı ürün sadeleştirme; MIT footer zorunluluğu değildir. |
| Demo rotaları kaldırılacaksa bağlı 101 dosyayı birlikte değerlendirmek | Kaynak/JSON başvuru envanteri; App.tsx bazı menü/notfound rotalarını doğrudan arar | Onay ve ayrı regresyon testleri gerekir. |
| 45 başvurusuz dosya ve 32 sunulmayan temayı hedefli temizlemek | Mevcut kaynak/panel taraması; kullanım lisansı yasağı olduğu için değil gereksiz kapsamı azaltmak için | Kesin silme kararı verilmedi. |
| Ham ikon SVG'lerini depoya/model varlıklarına kopyalamamak | Projede import yok; özel lisanslı paket içeriği; Git ignore zaten node_modules'ü dışlar | Mevcut durum korundu. |

Tema fontlarının lisans ailesi doğrulandı; kalan iş bildirimlerin dağıtıma taşınmasıdır.
Fotoğraf, bayrak, ürün/marka SVG'lerinin ayrı hakları dosya bazında bütünüyle
doğrulanmadı. Hiçbirinin kesin serbest ya da kesin izinsiz olduğu iddia edilmedi.

## ADIM 31.2 — sayfa bağımlılıkları ve Git kapsamı

29 kaynak dosyasında 93 sabit glyph sınıfı / 396 başvuru; ayrıca 150 `pi-fw/pi-spin`
yardımcı başvurusu tespit edildi. Dinamik katalog 261 ad içerir; birleşim 262 addır.
[icon-usage.csv](icon-usage.csv) dosya özeti güncellendi; önceki ApiConnectionStatus
sınıflandırması DataLens ortak bileşeni olarak düzeltildi. Sayılar metin taramasıdır,
tek tek render edilen ikon sayısı değildir.

[image-page-usage.csv](image-page-usage.csv) her public demo/layout görselinin kaynak
ve JSON bağlantısını verir. Demo görselleri auth, landing, blocks, CRUD, timeline,
UI Kit table/list/media/overlay/misc/input ve NotFound ekranlarına bağlıdır. Altı
ana DataLens sayfası fotoğraf kullanmaz; ortak layout logoları/banner/tema
görselleri yine görünür. 404 fallback'in `notfound/logo-blue.svg` kullanımı
temizlik sırasında korunmalıdır. Favicon ve global CSS bayrak sprite'ı ayrı ana
envanterdedir; bu CSV onları kapsamıyor.

`git ls-files --stage` boş, takip edilen dosya yok. node_modules/primeicons ve
dist ignore edilir. Buna karşılık **354 dosyalık public + sprite kapsamındaki aday**
üçüncü taraf varlıklar doğrudan depoya girebilir: 353 public dosya ve bir sprite.
Bu sayıya 126 font ve 56 tema CSS'i dahildir. Paket manifesti, ikon geometri
JSON'u ve gerçek font/görsel kopyaları farklı lisans kapsamlarıdır.

En az değişiklikli aday resmî MIT PrimeIcons **7.0.0**: resmî CSS'te 93/93 sabit
ve 261/261 katalog adı bulundu. Gerçek npm artifact'inin lisansı ve güvenliği,
kurulum/build ve görsel uyumluluğu henüz test edilmedi. SVG alternatifi seçilirse
sidebar/dashboard string modelleri, 12 özel anlam/marka/dolgu/animasyon eşlemesi
ve dinamik katalog ayrıca ele alınmalı. Lucide genel ISC + belirtilen MIT türevli
ikonlar; Tabler MIT seçeneğidir. Resmî kaynaklar ve onaylı uygulama sırası geçiş
planında listelenmiştir; hiçbir geçiş bu aşamada uygulanmadı.

## ADIM 31.3 — uygulama ve tarayıcı sonucu

Önceki bölüm ADIM 31.2 plan tarihidir. Artık gerçek npm **primeicons@7.0.0**
kuruludur: yalnızca package.json primeicons sürümü ve lockfile'ın kök bağımlılığı /
paket girdisi değişti; diğer sürümler korunmuştur. Güncel CSV envanterleri de
7.0.0 ve yeni bildirim dosyasına göre güncellendi. Public + sprite adayı artık
**355** dosyadır; 353 eski public + 1 yeni bildirim + 1 mevcut sprite.

8.0.2 inceleme yedeğinin dosya hash'leriyle public/src içinde eşleşme yok.
Bu kontrol her dönüştürülmüş kopyayı tek başına dışlamaz; kaynak/font URL taraması
ve orijinal Sakai MIT ikon JSON hash eşleşmesiyle birlikte değerlendirildi.
`icons.json` ve mevcut tema/font/demo dosyaları önceki hash'leriyle korunmuştur.

Gerçek Chrome'da 6 ana ekran × 2 tema × 2 viewport = **24 durum**, 6 sidebar
bağlantısı ve **93 sabit glyph kodu/font kontrolü** geçti. Tarayıcının indirdiği
WOFF2 gerçek 7.0.0 dosyasıyla eşleşti; 37 yerel ekran görüntüsü alındı. Mobil
sidebar açılış animasyonu tamamlanınca görünüm ayrıca kontrol edildi. İkon kaybı,
JS hatası veya yatay taşma tespit edilmedi. Ek gerçek kullanıcı akışı betiklerinde
**71 kontrol** geçti; geçerli upload mock yanıt kullanır ve SQL'e kalıcı kayıt yazmaz.

93 glyph'in aynı boyutta eski/yeni fontla render'ında piksel farkı var. Yeni
7.0.0, özellikle menü çizgileri, chart-bar/chart-scatter, ok/chevron, onay ve spinner
ikonlarında biraz daha iri/kalındır. Anlam ve kontroller korunur; kayıp glyph yok.
Piksel farkı, ikon anlamının değiştiği veya uygulamanın bozulduğu anlamına gelmez.

Frontend **187/187**, backend **260/260** test ve iki build başarılı; backend 0
hata/uyarı. Son npm audit **0 açık** bildirdi. Kalan yayın işi 126 fontun tam
OFL/Apache/telif bildirimleri ve belirsiz demo görsellerinin izin zinciridir.
Yeni [MIT metni](third-party/PrimeIcons-7.0.0-MIT.txt) repo ve public kopyalarında
korundu, production build'e aynı hash ile taşındı. Kök proje LICENSE'ı oluşturulmadı.

## ADIM 31.4 — tamamlanan font bildirimleri ve ayrı görsel listesi

[Font lisans rehberi](licenses/README.md), [kaynak/hash manifesti](licenses/sources.csv)
ve [126 dosyalık font-lisans eşlemesi](font-license-map.csv) eklendi. Inter'in
dört sürümü, Poppins 4.004, Lato 1.104 ve Roboto 2.137 için 7 tam lisans metni
ve 7 gerçek font telif dosyası repo/public dağıtımında korunur. Kopyalar indirilmiş
resmî metinlerle byte olarak aynıdır; uygulamadaki fontlar değiştirilmedi.

OFL/Apache metni kaynak ailesinin güncel lisansına varsayımla bağlanmadı. Inter
metadata git referansları/resmî v3.15 etiketi, Lato 1.104 tarihsel referans fontu,
Poppins 4.004 referans fontu ve Roboto'nun 2.137 sürüm artış commit'i kontrol edildi.
Kaynak lisans başlığıyla font telifindeki yıl farkları aynen korunarak belgelenir.
Roboto tarihsel ağacında ek NOTICE bulunmadığı [inceleme kaydında](licenses/roboto/2.137/NOTICE-REVIEW.md)
açıklanır; özgün upstream NOTICE varmış gibi dosya üretilmedi.

Yeni 14 public TXT dosyasıyla varlık CSV'si **687** satırdır. Bu yalnızca bildirim
eklenmesidir; 126 fontun ve mevcut görsel dosyalarının hash'leri korunmuştur.
GitHub adaylarında tam lisans/telif metinleri ve 126 satırlık bağlantıları bulunur.
Production build başarılı; yeni bildirimler dist'e aynı hash'lerle taşındı.

Görseller ayrı tutuldu: [151 dosyalık haklar envanteri](image-rights-inventory.csv)
ve [doğrulanmamış ayrı izin listesi](unverified-image-assets.csv) eklendi. 88 demo
referanslı + 36 statik başvurusuz aday + 27 ortak/tema/CSS kullanımı vardır.
Ortak grup 2 logo, 2 banner, 20 tema önizlemesi, 1 NotFound, 1 favicon ve 1 sprite'tır.
Altı temel analiz ekranı doğrudan demo fotoğrafı kullanmaz; ortak layout, 404 ve
tema paneli için mevcut görseller kullanılır. Bu nedenle toplu silme önerilmez.

Güvenli seçenekler [görsel raporunda](IMAGE-LICENSE-REVIEW.md): izin kaynağını ve
yeniden dağıtımı doğrulamak, onayla özgün varlıkla değiştirmek veya ilgili
referans/rota/CSS bağımlılığıyla birlikte hedefli kaldırmak. Hiçbiri bu turda
uygulanmadı; bütün ayrı görsel haklarının kesin izinli veya kesin izinsiz olduğu
iddia edilmedi. Font bildirimleri tamamlandı; görsel izin ve kök proje lisansı
kararları açık kalır. Uygulama değişmediği için unit/backend/tarayıcı paketleri
tekrar çalıştırılmadı; 187/260 önceki aşamanın sonuçlarıdır.

## ADIM 32 — G01/G02 tamamlandı; G03 yalnızca plan

G01 üç demo sayfasını, G02 Button sayfasını ve özel SCSS'yi kaldırdı; dört ilgili
sidebar öğesi çıkarıldı. G02'de frontend 187/187 test, production build ve Chrome'da
24/24 ekran kontrolü geçti. Bu sonuçlar G03 planlamasında yeniden çalıştırılmadı.

[Güncel 32 sayfa envanteri](STEP32-REMAINING-PAGES.csv): 6 temel, 3 hata, 23 demo.
[Sidebar envanteri](STEP32-SIDEBAR-INVENTORY.csv) grup/yer tutucu/dış bağlantıları da
ayırır; 20 kalan demo route'una sidebar bağlantısı vardır. Eski ikon/kaynak CSV
sayıları ait oldukları aşamanın kayıtlarıdır; yeni kalan-sayfa sayısı değildir.

G03 önerisi üç CountryService tüketici sayfasıyla sınırlıdır; servis, JSON, global
flag CSS/sprite, Table'ın kullandığı placeholder ve tüm font/lisans/ikon kataloğu
korunur. 151 görsel hash'i yeniden doğrulandı; hiçbir görsel bu gruplarda silinmedi.
G03'ün 42 dosyalık temel/hata/layout import grafiğine bağı yok. Kesin kapsam ve
yayın öncesi görsel işleri [temizlik planının 9. bölümünde](STEP32-CLEANUP-PLAN.md)
belirtildi. Görsel izin kararları kapandıktan ve temel akışlar doğrulandıktan sonra
lisanslı, açıkça ayrılmış demo sayfaları için temizliği ertelemek güvenli bitiş
seçeneğidir; G04–G10'u sırayla bitirmek yayın şartı değildir.
