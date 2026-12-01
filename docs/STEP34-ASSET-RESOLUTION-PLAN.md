# ADIM 34 — Görsel lisans sorunlarının çözüm planı

22 Kasım 2026. **Yalnızca araştırma ve plan; hiçbir silme/değiştirme yetkisi değildir.**
Yeni demo sayfası temizliği başlatılmayacak. G01–G03, kaynak kodu, sidebar, route,
CSS, JSON, fontlar, paketler ve mevcut lisans bildirimleri korunur.

[Görsel karar CSV'si](STEP33-IMAGE-DECISIONS.csv) 151 dosyanın yolu, boyutu, SHA-256,
upstream blob kimliği, commit'e bağlı kaynak URL'si, kullanım/izin durumu ve aday
güvenlik sınıfını taşır. [Denetim raporu](IMAGE-LICENSE-REVIEW.md) önceki sayıları korur.

## A. Yeni kaynak ve lisans kanıtları

1. Resmî depo: [primefaces/sakai-react](https://github.com/primefaces/sakai-react).
   Yerel inceleme deposunun origin'i bu resmî URL'dir; HEAD ve
   [SAKAI-SOURCE.json](../DataLensAI.Web/SAKAI-SOURCE.json) aynı
   **cef0db541432b7fad962a72e7ee2fbbb187500dd** commit'ini gösteriyor. Commit'teki package.json
   **10.1.0** sürümünü doğrular. Bu bir etiket iddiası değildir; sürüm + commit kaydıdır.
2. [Sabit commit lisansı](https://github.com/primefaces/sakai-react/blob/cef0db541432b7fad962a72e7ee2fbbb187500dd/LICENSE.md)
   bu tur web aracıyla alınamadı; aynı commit'in yerel Git nesnesinden salt okunur
   okundu. [Güncel resmî MIT metni](https://raw.githubusercontent.com/primefaces/sakai-react/master/LICENSE.md)
   web üzerinden açıldı. Tarihsel dosya ile güncel master birbirine karıştırılmadı.
3. Yerel [LICENSE-SAKAI.md](../DataLensAI.Web/LICENSE-SAKAI.md) tam MIT metnini ve
   **Copyright (c) 2018-2022 PrimeTek** bildirimini koruyor. Commit'teki lisansla
   CRLF/LF ve dıştaki boş satırlar normalize edilerek eşleşiyor. Lisans dosyaları
   değiştirilmedi/kısaltılmadı. Git nesnesinden okunan lisans SHA-256:
   **1dbbe2eac9148ca43f533395a56167f53a1772bbf0795185b71db410524dca35**; yerel bildirim SHA-256:
   **3260e25e2900b9959860a4268f0a0ee43505306591896d356963f73386654641**. Fark byte düzeyindedir; normalize metin aynıdır.
4. **151/151 görselin upstream kökeni doğrulandı:** 125 dosyanın Git blob hash'i
   aynı; 26 SVG'de yalnız CRLF/LF farkı var, SVG metni satır sonları normalize
   edilince aynı. Bu 26 dosya için byte eşitliği iddia edilmiyor. Public yollar
   commit'teki public yollarına, sprite src/styles yerine upstream styles yoluna
   eşleniyor; favicon upstream **app/favicon.ico** dosyasıyla byte olarak eşleşiyor.
   CSV tüm eşlemeleri ve blob değerlerini içerir. Yeni görsel indirilmedi;
   daha önce mevcut yerel Git nesneleri kullanıldı.
5. Commit ağacında LICENSE/NOTICE/COPYRIGHT/CREDITS/ATTRIBUTION adlarıyla bulunan
   bildirim yalnız kök LICENSE.md. README, ilgili kaynak metinleri ve SVG'lerde
   incelenen asset/image/photo lisansı veya Unsplash/Pexels vb. atıf ifadeleriyle
   ek bir izin zinciri bulunmadı. Bu, başka yerde kanıt yoktur demek değildir.
   [Resmî sakai-assets deposunun](https://github.com/primefaces/sakai-assets)
   incelenen kök görünümünde de ayrı lisans/atıf açıklaması görünmedi; sırf public
   olduğu için yeni izin kaynağı sayılmadı. İlgisiz Sakai/Vue/Angular lisansları
   bu React snapshot'ına uygulanmadı.

### MIT kapsamı ve devam eden belirsizlik

MIT, lisans verenin kapsadığı yazılım ve ilişkili dokümantasyon için kullanım,
değiştirme ve dağıtıma izin verir; kopyalarda telif/izin bildirimi korunmalıdır.
Repo kapsamındaki özgün Sakai kodu/asset'leri için bu ciddi bir olumlu lisans
kanıtıdır. **Ayrı bir asset lisansı bulunmaması otomatik yasak anlamına gelmez.**
Ancak dosya kökeni ve kök MIT beyanı; bağımsız üçüncü taraf fotoğrafçı/model,
gömülü raster görsel veya marka kullanımının tüm haklarını ayrıca kanıtlamaz.
Bu hakların varlığı veya ihlali konusunda kesin hüküm verilmez. Marka/logoyu
DataLens AI'nin özgün üretimi gibi göstermek veya destek/onay izlenimi vermek
ayrı bir konudur. İkon/fontların daha önce doğrulanan MIT/OFL/Apache bildirimleri
korunur; bu aşama onları yeniden lisanslamaz.

Sonuç: **köken kanıtı 151/151'e güçlendi; eksiksiz dosyaya özgü ayrı izin zinciri
sayısı hâlâ 0**. 151 dosyanın kesin izinsiz olduğu iddia edilmez. CSV'nin
third-party-redistribution-uncertain sınıfı yeni köken kanıtıyla birlikte okunmalı.

## B. 36 tüketicisiz adayın kesin listesi

Güncel TS/TSX, dinamik import/glob, SCSS/CSS url(), HTML ve public JSON değerleri,
önceki servis/JSON tüketici grafiği ve dosya adları tekrar incelendi. Üç sınıfın
sonucu: **36 güvenle kaldırılabilir aday; 0 dinamik kullanım şüphesi; 0 korunmalı**
(yalnız bu 36 aday içinde). "Aday" uygulama içi mevcut tüketici bulunmadığı
anlamındadır; dış istemcilerin doğrudan public URL kullanımını kanıtlayamayız.
Public URL ile erişilebilir olmak uygulama içi tüketici bulunduğu anlamına gelmez.

AppConfig'te 24 img başvurusu **20 benzersiz sabit önizleme yoluna** gidiyor.
24 aday önizleme bunlar arasında değil. _changeTheme(theme, colorScheme)
tema **CSS** dosyasını değiştirir; tema adına göre bu 24 görseli üretmez/yüklemez.
App.tsx'in glob'u yalnız page.tsx içindir; görsel wildcard loader'ı bulunmadı.
Nature dosya adlarını programatik üreten tüketici bulunmadı. nature9.jpg aktif
Overlay demosunda olduğundan aday listesinde değildir.

| Kesin dosya | Boyut (bayt) | Sınıf |
| --- | --- | --- |
| `DataLensAI.Web/public/demo/images/avatar/profile.jpg` | 8051 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature1.jpg` | 37920 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature10.jpg` | 52823 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature11.jpg` | 112361 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature12.jpg` | 111455 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature2.jpg` | 54921 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature3.jpg` | 52269 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature4.jpg` | 68218 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature5.jpg` | 71749 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature6.jpg` | 43165 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature7.jpg` | 69326 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/demo/images/nature/nature8.jpg` | 69337 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/arya-blue.png` | 2987 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/arya-green.png` | 2965 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/arya-orange.png` | 2933 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/arya-purple.png` | 2912 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/fluent-light.png` | 19817 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/luna-amber.png` | 9788 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/luna-blue.png` | 9751 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/luna-green.png` | 10066 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/luna-pink.png` | 9694 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/mira.jpg` | 19489 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/nano.jpg` | 48766 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/nova-accent.png` | 4385 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/nova-alt.png` | 2182 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/nova.png` | 1886 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/rhea.png` | 2904 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/saga-blue.png` | 970 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/saga-green.png` | 991 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/saga-orange.png` | 943 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/saga-purple.png` | 1059 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/tailwind-light.png` | 3602 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/vela-blue.png` | 1389 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/vela-green.png` | 1296 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/vela-orange.png` | 1520 | Güvenle kaldırılabilir aday; onay gerekli |
| `DataLensAI.Web/public/layout/images/themes/vela-purple.png` | 1296 | Güvenle kaldırılabilir aday; onay gerekli |

### İlk düşük riskli öneri: A34-IMG01 (en fazla 5 dosya)

Yalnız aşağıdaki beş JPG önerilir; sayfa/menü/JSON/CSS değişikliği gerekmez.
Şimdi silinmez. Her dosyanın izin kanıtını bularak koruma seçeneği de açıktır.

| Dosya | SHA-256 | Bayt |
| --- | --- | --- |
| `DataLensAI.Web/public/demo/images/nature/nature1.jpg` | `81371682a60971be751a8c53db0ca29d8e366e8ff8c67e5297381b9a7f36e300` | 37920 |
| `DataLensAI.Web/public/demo/images/nature/nature2.jpg` | `98a2f2792923bf2ca2bfed4e54ea52a71cfdc3f692279292201975db3378eb7b` | 54921 |
| `DataLensAI.Web/public/demo/images/nature/nature3.jpg` | `5a207de5bc746db3580dde6759099346de51714b43ca7e6d7fd9056044526ffa` | 52269 |
| `DataLensAI.Web/public/demo/images/nature/nature4.jpg` | `eaf21d31d58a6392931bd0981e1db040b8ea3217503fe04933ce33918176e915` | 68218 |
| `DataLensAI.Web/public/demo/images/nature/nature5.jpg` | `ef9dacef716e1b458555d42020b8b47c77d3253e943a144fe599c26fe2a2de3c` | 71749 |

**Yedek/geri alma kapısı:** ayrı uygulama onayından sonra yalnız bu beş dosyanın
güncel hash'i CSV'yle doğrulanacak; absolute ve gerçek yolların çalışma alanı içinde
olduğu kontrol edilecek. Ignore edilen .local/step34-img01/backup altında beş byte
kopyası + manifest alınacak ve kopya hash'leri doğrulanacak. Diğer kaynakların
hash'leri ayrıca kaydedilecek. Yalnız beş dosya kaldırılacak; dizin veya glob ile
silme yok. Hata halinde yalnız bu beş dosya geri yüklenecek; yeni kullanıcı dosyası
varsa üzerine yazılmadan durulacak. G01–G03 geri getirilmeyecek; git reset yok.

**Test kapısı:** frontend 187 test tabanı + production build; Chrome'da 6 temel
ekran × 2 tema × 2 viewport = 24 kontrol, sidebar, hata sayfaları, ikon kataloğu,
Media/Overlay kalan görsel tüketicileri, özellikle nature9.jpg ve G01–G03'ün yedi
NotFound route'u. Kalan görsellerde 404/JS hatası olmamalı; kaldırılan dosyaların
doğrudan URL sonucu SPA fallback olsa bile eski JPEG'in dönmediği kontrol edilmeli.
Backend/SQL çalıştırılmayacak, API mock kuralı yalnız localhost:5108/api/* olacak.
Onay alınmadan bu test/silme çalıştırılmaz; bugün uygulama testi yapılmadı.

## C. 31 ortak varlığın en düşük riskli çözümü

Altı temel ekranın kaynakları img/Image dosyası istemiyor. Chart.js sonuç çizimleri
ve PrimeIcons fontu bu envanterdeki JPG/SVG/PNG dosyalarına bağımlı değil. **Mevcut
layout** yine ortak varlıkları yükler. "Görsel işlevsel olarak zorunlu değil" ile
"dosyayı hemen silmek güvenli" aynı karar değildir.

| Varlık ailesi | Adet | Gerçek kullanım / öneri |
|---|---:|---|
| logo-dark.svg, logo-white.svg | 2 | Topbar/Footer tema dalları ve Landing. Köken+MIT kanıtıyla koruma seçeneği var; marka belirsizliği kapanmazsa özgün DataLens AI logo tasarımına ayrı onayla geçiş en anlamlı ürün düzenlemesidir. Önce referans/telifsiz özgün tasarım planı, sonra uygulama. |
| banner-primeblocks.png / -dark.png | 2 | Sidebar tanıtım bağlantısı; analiz işlevinin gereği değil. En küçük değişiklik, ayrı onayla yalnız banner referansı ve dosyalarını kaldırmaktır; bu tur sidebar değişmez. Alternatif olarak izin kanıtıyla koruma. |
| Beş access/error/notfound SVG | 5 | Korunan üç hata ekranı, NotFound kaldırılmış route fallback'i. İzin kanıtıyla koruma öncelikli; olmazsa eşdeğer erişilebilir özgün SVG/yerleşim planı. Hata sayfaları silinmez. |
| favicon.ico | 1 | index.html; upstream app/favicon.ico eşleşti. Marka kararı logoyla birlikte ele alınmalı; özgün DataLens AI favicon ayrı onayla. |
| 20 aktif tema önizlemesi | 20 | AppConfig'teki 20 sabit dosya. Temaları seçmek için görsel önizleme UI'sı kullanılıyor; tema CSS motoru bu görsellerden bağımsız. Öncelik MIT/kaynak kanıtıyla koruma; gerekirse renk/tema kimliğini koruyan özgün önizleme planı. Tema CSS/fontları değiştirilmez. |
| flags_responsive.png | 1 | Global Demos.scss → flags.css; Table .flag ve ülke kodları. Şimdi korunmalı. Ayrı izin kanıtı bulunamazsa Table davranışını koruyan izinli sprite/ülke gösterimi planı; CSS/JSON değişimi ayrı onay gerektirir. |

P1: görünür marka varlıkları (2 logo + favicon + 2 banner) ve 5 hata SVG'si için
karar; eşzamanlı olarak 20 önizleme ve sprite için kaynak/izin belgesi. Bu sıralama
hukuki risk puanı değil, görünürlük ve ürün etkisi önceliğidir. Hiçbir alternatif
çizilmedi, indirilmedi veya uygulanmadı; 31 dosyanın tamamı mevcut hash'inde.

## D. 84 demo görselinin sayfalara göre bağımlılığı

| Kalan demo sayfası | Bağlı benzersiz görsel |
| --- | --- |
| `DataLensAI.Web/src/pages/(main)/uikit/misc/page.tsx` | 5 |
| `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` | 21 |
| `DataLensAI.Web/src/pages/(main)/blocks/page.tsx` | 2 |
| `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx` | 40 |
| `DataLensAI.Web/src/pages/(full-page)/landing/page.tsx` | 8 |
| `DataLensAI.Web/src/pages/(full-page)/auth/login/page.tsx` | 1 |
| `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx` | 11 |
| `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx` | 31 |
| `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` | 30 |
| `DataLensAI.Web/src/pages/(main)/pages/timeline/page.tsx` | 1 |

Sayılar **örtüşür**: toplamları 84 değildir. **35 görsel birden fazla sayfa**
tarafından paylaşılır. JSON'daki ürün/avatar adları ve PhotoService item/thumbnail
yolları dolaylı bağımlılığa dahildir. Hiçbir demo görseli sayfasız kalmadı.

| Ortak kullanılan görsel | Sayfa tüketicileri |
| --- | --- |
| `DataLensAI.Web/public/demo/images/avatar/amyelsner.png` | `DataLensAI.Web/src/pages/(main)/uikit/misc/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/avatar/asiyajavayant.png` | `DataLensAI.Web/src/pages/(main)/uikit/misc/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/avatar/ionibowcher.png` | `DataLensAI.Web/src/pages/(main)/uikit/misc/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/avatar/onyamalimba.png` | `DataLensAI.Web/src/pages/(main)/uikit/misc/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/avatar/xuxuefeng.png` | `DataLensAI.Web/src/pages/(main)/uikit/misc/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/bamboo-watch.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/black-watch.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/blue-band.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/blue-t-shirt.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/bracelet.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/brown-purse.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/chakra-bracelet.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/galaxy-earrings.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/game-controller.jpg` | `DataLensAI.Web/src/pages/(main)/pages/timeline/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/gaming-set.jpg` | `DataLensAI.Web/src/pages/(main)/uikit/media/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/overlay/page.tsx`; `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/table/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/gold-phone-case.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/green-earbuds.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/green-t-shirt.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/grey-t-shirt.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/headphones.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/light-green-t-shirt.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/lime-band.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/mini-speakers.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/painted-phone-case.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/pink-band.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/pink-purse.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/purple-band.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/purple-gemstone-necklace.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/purple-t-shirt.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/shoes.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/sneakers.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/teal-t-shirt.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/yellow-earbuds.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/yoga-mat.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |
| `DataLensAI.Web/public/demo/images/product/yoga-set.jpg` | `DataLensAI.Web/src/pages/(main)/pages/crud/page.tsx`; `DataLensAI.Web/src/pages/(main)/uikit/list/page.tsx` |

### Sayfaları koruyarak uygulanabilir strateji

1. Önce aynı aile için kaynak/izin beyanı bul; mevcut upstream MIT + blob
   eşleşmesini kanıt dosyası olarak tut. Fotoğraf/marka zinciri açıklığa kavuşursa
   gerekli atıfları koruyarak dosyayı yerinde bırakmak sıfır UI değişikliğidir.
   Gerekirse kullanıcı ayrı yetki verirse resmî destek kanalından açıklama talebi
   hazırlanabilir; bu tur kimseye mesaj gönderilmedi.
2. Belirsizlik devam ederse **sayfaları silmeden** izinli/özgün varlıkla aynı dosya
   yolu ve ölçüde değiştirme planı yapılabilir. Bu henüz değiştirme onayı değildir.
   Aynı yol korunursa JSON/sayfa/CSS değişikliği çoğunlukla gerekmeyebilir; gömülü
   raster içeren mockup SVG'leri bütünüyle değerlendirilmelidir.
3. En yüksek bağımlılık etkisi ürün fotoğraflarıdır: CRUD/List/Table/Media/Overlay
   paylaşır; tek dosya çok ekranı etkileyebilir. Avatarlar Misc/Table; galleria
   büyük+thumbnail çiftleri Media; landing'in gömülü görselleri Landing; login,
   timeline, blocks daha yerel ailelerdir. CSV kesin çoklu tüketicileri kaydeder.
4. Fotoğraflar ve marka içeren logolar önce; aynı ailede kontrol edilmeden toplu
   silme/değiştirme yok. Dosya kaldırılsa açık demo sayfasında kırık img oluşabilir;
   Table harici placeholder fallback'i ağ/mahremiyet bağımlılığıdır, izin çözümü
   değildir. Özgün dosya/izinli alternatif seçilmeden fallback'e güvenilmez.

## E. Yayın hazırlığı ve güvenli bitiş

| Aşama | Gerekli karar | Şimdi yapılan / sonra ayrı onay |
|---|---|---|
| Kanıt | 151 dosya için köken, lisans, bağımlılık manifesti | Bu tur tamamlandı; ayrı üçüncü taraf izin belirsizliği açık. |
| Düşük etki | İlk 5 tüketicisiz JPG | Yalnız teklif; yedek/test kapısından sonra ayrı uygulama onayı. Kalan 31 aday otomatik dahil değil. |
| Aktif ürün kimliği | 31 ortak dosyayı koruma/değiştirme/kaldırma kararı | Banner/logo/favicon odaklı küçük ve kesin kapsam; temel/hata/tema davranışları korunur. |
| Demo dosyaları | 84 dosyayı izin belgesi veya izinli alternatifle koruma | Sayfa temizliği yapılmadan aile bazlı karar; henüz toplu işlem yok. |
| Son yayın kontrolü | Tutulacak dosyaların kanıtları ve iki dağıtım kapsamı | Yeni onaylardan sonra test/build/Chrome + kaynak/dist manifest karşılaştırması; gerçek add/commit/push ayrı yetki. |

**Kaynak ile build ayrımı:** 151 kaynak görsel hâlen GitHub adayı. 150 public
dosya mevcut G03 dist'e aynı yollarla, src sprite hash'li assets adıyla kopyalı.
CSV production yollarını kaydeder. dist ignore edildiği için kaynak depoya
eklenmez, fakat yayınlanırsa asset izin/bildirimleri yine geçerlidir. Public'de
başvurusu olmayan 36 aday build'den elenmez. Sadece gitignore eklemek production
sorununu, sadece sidebar saklamak kaynak dağıtımını çözmez.

**Yayın öncesi zorunlu kapılar (proje politikası):** tutulacak dosyaların köken ve
uygulanabilir lisans şartlarını belgelemek; açık üçüncü taraf/marka belirsizlikleri
için koruma/izinli alternatif/çıkarma kararını netleştirmek; telif bildirimlerini
korumak; kaynak ve dist dosyalarını ayrı kontrol etmek; gizli config/üretim
çıktılarının yanlışlıkla Git'e girmediğini son kez doğrulamak. Bunlar 151 dosyanın
tamamının mutlaka değiştirilmesi gerektiği anlamına gelmez.

**İsteğe bağlı:** demo menüsünü tamamen bitirmek, kullanılmayan her dosyayı tek tek
temizlemek, mevcut ikon/fontları değiştirmek veya yeni görsel sistemine geçmek.
Bu aşamada yeni demo temizliği yok. Yukarıdaki yayın kapıları kapanınca asset
temizliğini durdurmak yeterlidir; G04 vb. adımları sırayla açmak gerekmiyor.

## Doğrulama ve uygulama sınırı

Bu tur yalnız karar CSV'si, görsel raporu ve bu plan güncellendi. Görsel hash'leri
ADIM 33 ile aynı; G01–G03 korunuyor. Kaynak kodu, JSON, CSS, layout, font, paket,
lisans bildirimleri değişmedi. Git add/commit/push, backend/SQL, migration yok.
Görsel indirme/üretme yok; yerel upstream objeleri okundu, web'den yalnız metin
kaynakları incelendi. Test/build/Chrome tekrar çalıştırılmadı; önceki G03 sonucu
yeni test sonucu olarak sunulmaz.

**İlk olası uygulama yalnız A34-IMG01 beş JPG'dir ve kullanıcı onayı bekler.**
