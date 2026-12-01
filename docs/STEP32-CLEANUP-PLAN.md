# ADIM 32 — Revize, grup bazlı temizlik planı

**Durum (2026-11-22): 183 dosyalık toplu temizlik onaylanmadı. G01 ve G02 ayrı onaylarla tamamlandı. G03 yalnızca planlandı; üç sayfalık kesin öneri ve yayın öncelikleri bölüm 9'dadır.**

Bu belge eski toplu planın yerine geçer. [Eski 183 dosya listesi](STEP32-DELETE-LIST.csv) tarihsel inceleme kaydıdır; silme yetkisi değildir. [Revize aday listesinde](STEP32-REVIEWED-CANDIDATES.csv) G01/G02 tamamlanma durumu ve daraltılmış G03 önerisi güncellendi; kaldırılmış dosyaların eski hash'leri tarihsel kayıt olarak tutulur. G02'nin özel SCSS dosyası eski 183 satırda yoktur, bölüm 8'de kayıtlıdır. Sonraki gruplar ayrıca onaylanmalıdır.

## 1. icons.json neden korunuyor?

Önceki önerinin gerekçesi bir lisans sorunu değil, demo kataloğu ile veri dosyasını birlikte sadeleştirmekti. Ancak bu dosya **şu anda kullanılmaktadır**:

```text
/utilities/icons
  -> src/pages/(main)/utilities/icons/page.tsx:12
  -> IconService.getIcons()
  -> /demo/data/icons.json
```

Dosya 336.615 bayt (yaklaşık 329 KiB), 261 ikon ve 554 vektör path kaydı içerir. Metadata MIT beyan eder; kayıtlı resmî Sakai commit'iyle SHA-256 eşleşmesi doğrulanmıştır. Kaynak kaydı ve MIT telif metinleri korunur. PrimeIcons 7 CSS/font çalışma zamanı bu JSON'dan bağımsızdır.

**Karar: icons.json, IconService.tsx ve utilities/icons/page.tsx silme önerisinden çıkarıldı.** Kullanıcı daha sonra demo kataloğunu kaldırmak isterse dosyanın ayrıca tutulması da mümkündür.

Korumanın etkisi lisans belirsizliği değildir: dosya public altında olduğu için build'e kopyalanır, doğrudan URL ile erişilir ve dağıtımı yaklaşık 329 KiB büyütür. Ana ekranlar bunu istemediği sürece başlangıçta yüklenmez. Gereksiz kapsam/bakım maliyeti olabilir; tek başına bu nedenle silmek zorunlu değildir. Marka ikonları için MIT kod izni, marka desteği iddiasıyla karıştırılmamalıdır. Görsel haklarıyla ilgili önceki açık maddeler ayrı kalır.

## 2. 21 JSON dosyasının gerçek kullanımı

Tam kaynak yolları, loader tanımı ve **çağrı satırları** [STEP32-JSON-USAGE.csv](STEP32-JSON-USAGE.csv) içinde kaydedildi. Kaynak tüketicisi yok ifadesi dışarıdan doğrudan URL erişimi yok demek değildir; statik uygulama analizi sonucudur.

| JSON | Loader / mevcut tüketici | Karar |
|---|---|---|
| chat.json | Kaynakta tüketici yok | Ayrı küçük yetim-veri grubu; şimdi korunur |
| countries.json | CountryService.getCountries → /uikit/floatlabel, /uikit/input, /uikit/invalidstate | Üç sayfa dururken korunur |
| customers-large.json | CustomerService.getCustomersLarge → /uikit/table (iki çağrı) | Table kaldırılmadan korunur |
| customers-medium.json | CustomerService.getCustomersMedium → /uikit/table | Table kaldırılmadan korunur |
| customers-small.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |
| file-management.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |
| files-lazy.json | NodeService.getLazyFiles loader'ı var; çağrısı yok | Aktif veri diye sınıflandırılmaz; NodeService grubunda incelenir |
| files.json | NodeService.getFiles → /uikit/tree | Tree kaldırılmadan korunur |
| filesystem-lazy.json | NodeService.getLazyFilesystem loader'ı var; çağrısı yok | NodeService grubunda incelenir |
| filesystem.json | NodeService.getFilesystem → /uikit/tree | Tree kaldırılmadan korunur |
| icons.json | IconService.getIcons → /utilities/icons | **Korunur; silme önerisinden çıkarıldı** |
| mail.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |
| members.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |
| photos.json | PhotoService.getImages → /uikit/media; itemImageSrc/thumbnailImageSrc dinamik görsel yolları | Media kaldırılmadan korunur |
| products-mixed.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |
| products-orders-small.json | ProductService.getProductsWithOrdersSmall → /uikit/table | Table kaldırılmadan korunur |
| products-orders.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |
| products-small.json | ProductService.getProductsSmall → /uikit/media, /uikit/overlay | İki tüketici de kalkmadan korunur |
| products.json | ProductService.getProducts → /pages/crud ve /uikit/list | Bütün tüketiciler kalkmadan korunur |
| scheduleevents.json | Kaynakta tüketici yok | EventService ile otomatik ilişkilendirilmez |
| tasks.json | Kaynakta tüketici yok | Ayrı yetim-veri grubu |

Sonuç: **10 çağrılan JSON** (icons.json dahil), **2 çağrılmayan loader**, **9 kaynak tüketicisi bulunmayan dosya**. EventService /demo/data/events.json adresini kullanır; bu scheduleevents.json değildir ve EventService çağrı yeri bulunmadı. Bu demo tutarsızlığı gerçek API'ye ait değildir; bu aşamada düzeltilmedi.

## 3. Tamamlanan grup: G01

Kesin liste [STEP32-GROUP-01.csv](STEP32-GROUP-01.csv):

```text
DataLensAI.Web/src/pages/(main)/pages/empty/page.tsx
DataLensAI.Web/src/pages/(main)/uikit/formlayout/page.tsx
DataLensAI.Web/src/pages/(main)/uikit/message/page.tsx
```

Bu üç sayfa yalnızca React/PrimeReact bileşenleri kullanır; yerel servis, JSON, görsel veya özel SCSS importu yoktur. **Bu grupta hiçbir varlık, JSON, font veya ortak CSS silinmez.** Yalnızca bu üç dosya ve AppMenu.tsx içindeki aynı üç rota bağlantısı ele alınır. Router App.tsx, main.tsx, layout, AppConfig, topbar ve footer değiştirilmez. Vite'ın mevcut page glob'u kaldırılan sayfaları listelemeyecek; bilinmeyen yollar mevcut NotFound'a düşecektir.

G01 ayrı kullanıcı onayıyla gerçek projede tamamlandı. Frontend **187/187 test**, production build ve gerçek Chrome'da altı ekran × iki tema × iki görünüm **24/24 kontrol** başarılı. Altı sidebar yönlendirmesi, kaldırılan üç rotanın NotFound davranışı, üç hata sayfası, ikon kataloğu ve 24 tema önizlemesi de doğrulandı. Bu onay sonraki gruplara yetki vermez.

İlk Chrome denemesinde geniş `*/api/*` kuralı frontend `/src/api/` modüllerini de engelledi; G01 geri alındı. Yeniden uygulamadan önce kural backend origin'i ve `/api/` yolu ile sınırlandı, değiştirilmemiş dashboard üzerinde doğrulandı ve G01 başarıyla yeniden uygulandı. Başarılı test kaydı ignore edilen `.local/step32-g01-retry/browser-report.json` dosyasındadır. Sağlık yanıtı tarayıcı içinde simüle edildi; gerçek backend/SQL çalıştırılmadı.

## 4. Etkilenmeme kanıtı ve sınırı

- Altı DataLens kökü, üç hata sayfası, ortak Layout ve ApiConnectionStatus'tan çıkan **42 yerel dosyalık import grafiği** çözümlendi. Dizin importları gerçek index.d.ts dosyasına çözümlenir; tip bildirimleri sayıya dahildir. G01'e veya src/demo çalışma zamanı servislerine import kenarı yok. [Core bağımlılık listesi](STEP32-CORE-DEPENDENCIES.csv), [tüm mevcut import kenarları](STEP32-DEPENDENCY-EDGES.csv).
- Bununla birlikte **mevcut App.tsx glob'u bugün bütün demo sayfalarını route eder**. Bunlar uygulama çapında erişilemez/kullanılmıyor diye sunulmaz; demo rotalarının kaldırılması onaylı kapsam kararı olacaktır. App.tsx'in /uikit/menu özel bağımlılığı G01'de korunur.
- main.tsx halen global Demos.scss import eder. G01 bu importu/stil dosyalarını değiştirmez; bütün demo CSS'lerinin kaldırılması güvenli varsayılmaz.
- [Korunan dosyalar manifesti](STEP32-PROTECTED-FILES.csv) backend, paketler, core/hata kökleri, 56 tema CSS'i, 126 font ve lisansları içerir. [Korunan 30 görsel](STEP32-PROTECTED-IMAGES.csv) ayrı hash listesiyle tutulur: 2 ortak logo, 2 banner, 20 tema önizlemesi, 5 hata SVG'si, favicon. Ayrı görsel hakları bu planla onaylanmış sayılmaz.
- Tema CSS'leri ve font URL'leri, AppConfig/context mekanizması ve aktif banner/logolar değişmeyecektir. Sadece statik önizleme aramasına dayanarak bu varlıkların hiçbiri silinmeyecek.
- Eski listeye dahil olmayan iki yardımcı dosya tespit edildi: src/Documentation.tsx ve uikit/button/index.module.scss. Kapsam otomatik genişletilmedi. İlki documentation sayfasınca, ikincisi yalnızca button sayfasınca kullanılır. Bunlar G01'e dahil değildir.

### Tarihsel kayıt: kaynağı değiştirmeden G01 denemesi

G01 uygulamasından önce ignore edilen ayrı bir inceleme kopyası oluşturulmuştu: gerçek dosyalar silinmeden üç sayfa bu kopyaya alınmadı ve kopyadaki menüden üç tam öğe çıkarıldı. Kopyada **187/187 frontend testi** ve **production build** başarılıydı. O inceleme kaynakları değiştirmedi; daha sonra gerçek G01 uygulaması ve tarayıcı doğrulaması yukarıdaki şekilde tamamlandı. Backend bu incelemede çalıştırılmadı; önceki 260 test sonucu yeni çalıştırma diye sunulmaz.

## 5. Sonraki bağımsız gruplar — şu anda onay istenmiyor

| Grup | Olası kapsam | Önkoşul / atomik sınır |
|---|---|---|
| G02 — tamamlandı | Button page + yalnızca ona ait index.module.scss (2 dosya) | Tek sidebar öğesi çıkarıldı; 187 test, build ve 24 Chrome kontrolü geçti. |
| G03 — daraltılmış öneri | Yalnızca Floatlabel/invalidstate/input sayfaları (3 dosya) | Bölüm 9 geçerlidir. CountryService, countries.json ve ortak flag CSS/görselleri bu grupta korunur. |
| G04 bağımlılık ailesi | CRUD/list/media/overlay/table + Product/Customer/Photo servisleri + altı JSON (14 dosyalık aile; tek uygulama grubu değildir) | Beş sayfa tek tek G04a–e olarak ele alınır. Son tüketiciler kalkınca ProductService + üç JSON (G04f: 4), CustomerService + iki JSON (G04g: 3), PhotoService + photos.json (G04h: 2) ayrı onaylanır. Timeline/blocks tüketicileri varken görseller silinmez. |
| G05 | Tree + NodeService + dört tree JSON (6 dosya) | İki lazy loader'ın çağrılmadığı ayrıca belgelenir; API veya core veri gibi sunulmaz. |
| G06 | Menü ana sayfası ve üç alt sayfa (4 sayfa) | App.tsx zorunlu MenuPage araması/özel route bloğu aynı grupta düzenlenir; körlemesine sayfa silinmez. |
| G07 | Documentation route ve gerekirse reexport helper'ı | Aktif topbar linkiyle birlikte ayrı incelenir. Helper otomatik eklenmez. |
| G08 | Diğer demo rotaları | Her rota ayrı küçük grup; blocks, timeline, landing, login ve diğer UI örneklerinin kendi varlık tüketicileri ayrı teyit edilir. |
| G09 | Kaynak tüketicisi bulunmayan dokuz JSON ve kullanılmayan EventService | En fazla beş dosyalık bağımsız alt gruplar; ayrı onay, doğrudan URL erişimi ve demo bağlamı raporlanır. |
| G10 | BlockViewer gibi kalan yardımcılar | Son sayfa tüketicisi kalktıktan sonra ayrı onay. |
| Beklemede | Yedi global demo stil/bayrak dosyası | icons/docs ve diğer tüketiciler tekrar incelenmeden çıkarılmaz. Main importu yan etkili olduğundan ayrı risk grubu. |
| Beklemede | 96 demo görseli ve 24 önizleme adayı | Önceki 183 listenin görsel kısmı otomatik uygulanmaz. Her dosya için son statik + JSON + dinamik tüketici sıfırlanmalı; 30 korunan görsel kesin dışarıda kalmalı. |

Bu tablo toplu silme izni değildir. [183 eski adayın her birinin güncel kararı](STEP32-REVIEWED-CANDIDATES.csv) ve ayrı JSON tablosu tam dosya listesi olarak kullanılmalıdır. icons.json ve iki katalog tüketicisi **KEEP** statüsündedir.

## 6. Her gerçek grup için zorunlu durak ve test kapısı

1. Güncel dosya/hash, geri alma ve korunacaklar listesi gösterilir; yalnızca o grup için onay alınır.
2. Son tüketici analizi tekrar yapılır; belirsiz bağımlılık varsa dosya tutulur.
3. Yalnızca onaylı dosyalar ve ilgili menü/import kayıtları değiştirilir.
4. **Her grubun ardından npm test ve npm run build** çalıştırılır.
5. Gerçek Chrome: altı core ekran ve sidebar yönlendirmeleri, açık/koyu tema, mobil, üç hata ekranı, kaldırılan grubun rotalarının NotFound davranışı; font/ikon/logo/CSS/görsel 404 ve JS hataları kontrol edilir. G01'de üç eski URL ve korunacak 30 görsel ayrıca kontrol edilir.
6. Veri kullanan grupta ilgili kalan demo tüketicileri de açılır; beklenmedik /demo/data istekleri ve görsel URL'leri kontrol edilir. Geçerli upload testleri mock yanıt kullanır; SQL'e veri yazılmaz.
7. Test/bağımlılık hatasında ilerleme **durur**; başka grup uygulanmaz. Sonuç ve geri alma durumu bildirilir.
8. Başarılı sonuç kullanıcıya sunulur. Sonraki gruba otomatik geçilmez. Son konsolidasyonda backend 260 test ve build yeniden çalıştırılır; API davranışına dokunulmaz.

SPA NotFound görünmesi HTTP response status'unun mutlaka 404 olduğu anlamına gelmez; kaldırılan demo içeriğinin erişilememesi ve doğru fallback ayrıca doğrulanır.

## 7. Geri alma ve ilgisiz dosyaların korunması

İlk inceleme yedeği .local/step32/backup altında **586 paylaşım adayı dosyayı** kendi yolu/hash'iyle tutar; G01 öncesine ait tarihsel snapshot'tır. G01'in güncel uygulama yedeği `.local/step32-g01-retry/backup` altında yalnızca üç sayfa ve AppMenu.tsx'i içerir. G02 için bu eski menü yedeği kullanılmaz: G01 tamamlandıktan sonraki AppMenu.tsx ayrıca yedeklenmelidir. Tam yedeği projeye geri kopyalamak veya git reset kullanmak yoktur.

Her onaylı gruptan hemen önce o grubun güncel dosyaları ayrı snapshot'a alınmalı. Silme hedefi absolute path olarak çalışma alanı içinde ve hash'i onaylanan sürümle aynı olmalı; kullanıcı arada değiştirdiyse işlem durmalı. Her düzenleme sonrası yeni hash kaydedilmeli.

Geri alma yalnızca grubun kaydındaki dosyalara uygulanmalı. Düzenlenen dosyanın hash'i artık bizim ürettiğimiz sürümle uyuşmuyorsa kullanıcı değişikliği sayılıp üzerine yazılmamalı. Silinen dosyanın yerine yeni dosya gelmişse o da ezilmemeli. Onaylı grup dışındaki kaynak, backend, paket, font/lisans ve aktif görsellere dokunulmamalı.

İnceleme kopyası .setup/step32-review altında ignore edilir; font veya lisans verisi kaybedilmedi. Git add/commit/push, migration, SQL yazımı ve kök LICENSE oluşturma yapılmadı.

## 8. G02 — Button demosu ve özel SCSS modülü (tamamlandı)

**Uygulama sonucu:** Kullanıcı onayıyla iki dosya ve tek Button sidebar öğesi kaldırıldı. Frontend 187/187, production build ve gerçek Chrome'da 24/24 ekran kontrolü başarılı. Altı sidebar bağlantısı, G01'in üç rotası + `/uikit/button` için NotFound, hata sayfaları, ikon kataloğu ve tema önizlemeleri doğrulandı. Kapsam dışı 589 dosyanın hash'i değişmedi. Geri alma yedeği `.local/step32-g02/backup/`, test kaydı `.local/step32-g02/browser-report.json` altında. SQL/backend ve Git staging değiştirilmedi. Aşağıdaki G02 kapsam/hash/geri alma ayrıntıları **uygulama öncesi plan kaydıdır**, yeni bekleyen işlem değildir; yeni onay yalnızca bölüm 9 için istenir.

### Kesin kapsam ve mevcut durum

G02 daha önce bölüm 5'te **Button page + özel index.module.scss** olarak belirlenmişti. Revize 183 aday CSV'sinde yalnızca sayfa `G02-button-with-private-scss` grubundadır. SCSS eski 183 listesinde yoktur; tek tüketicili olduğu şimdi tekrar doğrulandı. Bu nedenle aşağıdaki **iki dosyanın ikisini de** kapsayan açık uygulama onayı gerekir; eski CSV yeni silme yetkisi sayılmaz.

| İşlem | Kesin dosya | Boyut | SHA-256 (inceleme anı) |
|---|---|---:|---|
| Onaydan sonra kaldır | `DataLensAI.Web/src/pages/(main)/uikit/button/page.tsx` | 11.887 bayt | `fd84341cdb5c0a45dc5564783884d236fdd9c18a61b3f568c61ca878d8f5552e` |
| Onaydan sonra kaldır | `DataLensAI.Web/src/pages/(main)/uikit/button/index.module.scss` | 4.569 bayt | `f71ef36d1ce94b0c4b3884ab19c7e239bf8d6730272476c5af869a09bf4a8fad` |
| Yalnızca tek menü öğesini düzenle | `DataLensAI.Web/src/layout/AppMenu.tsx` | — | `51132491ac1af7f1ac1c010cfd020d2625af3019c103ad4c350b2a896ecf9ca7` |

Kaldırılacak tek sidebar kaydı, **UI Components → Button**:

```tsx
{ label: 'Button', icon: 'pi pi-fw pi-mobile', to: '/uikit/button', class: 'rotated-icon' },
```

G02 uygulamasında menü dosyası bütünüyle kaldırılmadı; yalnızca yukarıdaki öğe çıkarıldı. G01'in üç kaldırılmış öğesi geri getirilmedi.

### Bağımlılık incelemesi

- `button/page.tsx:1–5`: React/useState, PrimeReact `SplitButton`, `Button`, `classNames` ve tek yerel import `./index.module.scss`. Sayfaya başka bir kaynak modülünden doğrudan import bulunmadı; erişim `App.tsx` sayfa glob'u ve `AppMenu.tsx:36` bağlantısı üzerinden.
- `styles['p-button']`, `styles['google']`, `styles['twitter']`, `styles['discord']` yalnızca bu sayfanın 135, 141 ve 147. satırlarındaki üç örnek düğmede kullanılıyor. SCSS modülünün tek importu sayfanın 4. satırında. Modülde başka stylesheet importu, `url()`, font veya görsel bağlantısı yok. CSS değişkenlerini mevcut temadan okuması, temanın bu modüle bağımlı olduğu anlamına gelmez.
- Sayfa JSON, demo servisi, görsel, dosya yükleme veya API isteği kullanmıyor. Yerel loading durumları ve 2 saniyelik zamanlayıcılar var; demo modelindeki Update/Delete/Home metinleri backend işlemi yapmıyor. Marka örnekleri görsel dosyası değil PrimeIcons sınıfları kullanıyor; ikon/font dosyaları korunacak.
- `App.tsx:6` glob'u `./pages/**/page.tsx` dosyalarını route ediyor. Sayfa kaldırılırsa `/uikit/button` route'u üretilmez ve mevcut `path="*"` NotFound'a düşer. `/uikit/menu` ve `/pages/notfound` özel aramaları korunur; router düzenlemesi gerekmiyor.
- `AppMenu.tsx` kaydındaki `rotated-icon` ortak `src/styles/layout/_menu.scss:77` kuralını kullanıyor. Yalnızca menü kaydı çıkarılacak; bu ortak CSS kuralı ve dosyası **silinmeyecek**.
- PrimeReact `Button` bileşeni temel ekranlarda ve AppConfig'te kullanılıyor. G02 yalnızca demo sayfasını kaldırır; `primereact/button`, `primereact/splitbutton`, paketler ve lockfile kapsam dışıdır.
- Güncel `src` altındaki **97 TS/TSX/SCSS/CSS dosyası** yeniden tarandı. Altı temel sayfa, üç hata sayfası, layout ve API kartından başlayan yerel import grafiği **42 dosya** içeriyor; iki G02 hedefine ulaşan bağımlılık **yok**. Grafik statik yerel importları kapsar; glob ile route erişimi yukarıda ayrıca değerlendirilmiştir. Önceki CSV grafiği tekrar üretilmedi; G01 öncesi tarihsel kayıt olarak tutuldu.

Korunacak temel rotalar: `/`, `/datasets/upload`, `/analyses/quality`, `/analyses/statistics`, `/analyses/anomalies`, `/analyses/multivariate`. Üç hata sayfası, ortak sidebar/layout, AppConfig, tema/context, `main.tsx`, global Demos.scss, 30 korunan görsel, 126 font, tüm JSON'lar, IconService, MIT `icons.json`, ikon kataloğu ve lisans/telif bildirimleri kapsam dışıdır.

**Planlanan risk düşüktü.** Bir demo route'u, bir CSS modülü ve bir menü öğesiyle sınırlıydı. Uygulama sonrası G02'ye ait test/build/Chrome kontrolleri bölüm başındaki sonuçlarla ayrıca tamamlandı.

### Yalnızca onaydan sonra uygulanacak geri alma planı

1. İki hedef ve güncel AppMenu.tsx'in absolute/gerçek yollarının çalışma alanı içinde olduğunu, normal dosya olduklarını ve inceleme hash'leriyle uyuştuklarını doğrula. Fark varsa üzerine yazma; yeniden incele.
2. Ignore edilen `.local/step32-g02/backup/` altında **yalnızca bu üç dosyanın** byte kopyalarını ve SHA-256 manifestini oluştur; kopyaları yeniden hash'leyerek doğrula. Uygulama öncesi kapsam dışı dosyaların hash listesini de al; yedekleme/silme kapsamını genişletme.
3. Önce test düzeneğini mevcut G01 sonrası dashboard üzerinde doğrula. Sonra yalnızca iki G02 dosyasını kaldır ve tek Button menü nesnesini çıkar. Düzenlenmiş menünün yeni hash'ini kaydet.
4. Gerçek uygulama/test/build hatasında sonraki gruba geçme; yalnızca bu iki dosyayı ve menüyü G02 yedeğinden geri yükle. G01 yedeğini veya toplu snapshot'ı kullanma; G01 temizliği korunmalı.
5. Geri yüklemeden önce menü mevcut hash'inin bizim ürettiğimiz sürümle eşleştiğini doğrula. Silinen dosya yolunda yeni kullanıcı dosyası varsa ezme; eşzamanlı değişiklik halinde dur ve bildir. Sonunda üç dosyanın eski hash'lerini ve kapsam dışı dosyaların değişmediğini doğrula.
6. Tarayıcı test altyapısı bozulursa bunu uygulama hatası sayma; yeni gruba geçme, eksik doğrulamayı ve G02'nin uygulanmış/geri alınmış durumunu açıkça raporla. Çalışan kullanıcı süreçlerini kapatma.

### Test kapısı ve G01 Chrome kuralının korunması

- Onaydan sonraki uygulamada `npm --prefix DataLensAI.Web test` ve `npm --prefix DataLensAI.Web run build` başarılı olmalı; 187 testlik mevcut tabanda regresyon olmamalı. Backend kaynakları/paketleri değişmeyecek; bu grubun testi için SQL/API süreci veya migration gerekmiyor.
- G01'de doğrulanan `.local/step32-g01-retry-browser.mjs` değiştirilmeden referans tutulacak. G02 için ayrı test çıktısı/düzeneği kullanılacak; önce G01 sonrası değiştirilmemiş dashboard ve mevcut Button öğesi kontrol edilecek. Eski G01 `--preflight` kontrolü üç kaldırılmış G01 öğesini beklediği için G02'de aynen çalıştırılmaz.
- CDP Fetch eşlemesi **`http://localhost:5108/api/*`** olarak korunacak; handler ayrıca `new URL(request.url).origin === 'http://localhost:5108'` ve `pathname.startsWith('/api/')` şartlarını doğrulayacak. Eşleşmeyen istekler devam ettirilecek. `*/api/*` geniş kuralına dönülmeyecek; `http://localhost:5173/src/api/*` frontend modülleri engellenmeyecek. API adresi değişmişse origin açıkça yeniden doğrulanacak; wildcard ile kapsam genişletilmeyecek.
- Sağlık GET'i tarayıcı içinde güvenli yanıtla simüle edilecek; kontrollü API HTTP 503 denemesi frontend modüllerini engellemeden doğrulanacak. Analiz/upload POST'u gerçek backend'e gönderilmeyecek; SQL'e erişilmeyecek. Mock sağlık kartı gerçek API bağlantısı kanıtı diye sunulmayacak.
- Gerçek Chrome: altı temel ekran × açık/koyu tema × masaüstü/mobil = **24 ekran kontrolü**, altı sidebar bağlantısı, mobil menü aç/kapa, ikon/font yüklenmesi ve yatay taşma kontrolü. Gerekirse ilgili ekran görüntüleri incelenecek.
- `/uikit/button` için kaldırılmış demo içerik yerine **Not Found** ve ana sayfaya dönüş bağlantısı doğrulanacak. SPA fallback HTTP 200 dönebilir; salt status kodu kabul/red ölçütü olmayacak. Sidebar'da Button bağlantısının bulunmadığı ve altı temel öğenin korunduğu kontrol edilecek.
- G01 regresyonu: `/pages/empty`, `/uikit/formlayout`, `/uikit/message` NotFound olarak kalmalı. `/auth/access`, `/auth/error`, `/pages/notfound` ve `/utilities/icons` çalışmalı; ikon kataloğunun JSON'u, tema önizlemeleri, font/ikon/logo/CSS/görsel isteklerinde beklenmedik hata veya 404 ve JavaScript hatası bulunmamalı.
- Son kontrol: yalnızca iki silme + bir menü düzenlemesi; diğer dosyalar hash ile değişmemiş; Git staging boş. Git add/commit/push, paket değişikliği, SQL ve migration yok. Sonuç kullanıcıya sunulmadan ve yeni onay alınmadan G03 veya başka gruba geçilmez.

## 9. G03 — üç CountryService tüketicisi; yalnızca sayfa temizliği önerisi

### Güncel envanter ve öncelik

G01/G02 sonrasında **32 page.tsx** var: 6 temel ekran, 3 korunacak hata sayfası ve **23 demo sayfası** (korunan MIT ikon kataloğu dahil). [Güncel sayfa envanteri](STEP32-REMAINING-PAGES.csv) her sayfanın route'unu, importlarını, yerel bağımlılıklarını, görsel bağlarını, ikonlarını, hash'ini ve önceliğini içerir. [Sidebar envanteri](STEP32-SIDEBAR-INVENTORY.csv) **56 model nesnesini** menü hiyerarşisiyle listeler; bu sayı 56 sayfa/bağlantı demek değildir. 23 demonun **20'si sidebar'dan erişilir**; menu/seat, menu/payment ve menu/confirmation alt rotaları demo içinden erişilir. `/pages` menü kapsayıcısı tek başına sayfa değildir. Model dışındaki PrimeBlocks banner bağlantısı ve açık/koyu iki görseli ayrıca korunur.

| Öncelik | Kalan demo rotaları | Karar |
|---|---|---|
| A — yayın öncesi görsel izin kararı gerekir (11 sayfa) | `/auth/login`, `/landing`, `/blocks`, `/pages/crud`, `/pages/timeline`, `/uikit/input`, `/uikit/list`, `/uikit/media`, `/uikit/misc`, `/uikit/overlay`, `/uikit/table` | Kaydı doğrulanmamış doğrudan/dolaylı görseller içerir. Bu grupta sayfa silmek hukuken zorunlu ilan edilmez; tutulacak dosyaların izin zincirini doğrulama, bağımlılıklarıyla kaldırma veya özgün varlıkla değiştirme kararlarından biri yayın öncesi kapanmalıdır. İzin kanıtı bulunamaz ve kaldırma seçilirse bağlı sayfalar da aynı kapsamda ele alınır. |
| B — portföy sadeleştirmesi önerilir (6 sayfa) | `/uikit/charts`, `/uikit/file`, `/uikit/floatlabel`, `/uikit/invalidstate`, `/uikit/panel`, `/uikit/tree` | İncelenen kayıtlarda bu sayfalara özgü belirsiz görsel bağı bulunmadı. Ürünle ilgisiz örneklerdir; temizliği kalite tercihidir. File demo adı gerçek CSV upload ekranıyla karıştırılmamalı; demo endpoint davranışı yayın öncesi kullanılacaksa ayrıca test edilmelidir. |
| C — korunur veya temizlik ertelenir (6 sayfa) | `/utilities/icons`, `/documentation`, `/uikit/menu`, `/uikit/menu/seat`, `/uikit/menu/payment`, `/uikit/menu/confirmation` | İkon kataloğu açıkça korunur. Documentation ve dört menu demosunun temizliği ertelenebilir; menu özel router bağı ve documentation/topbar bağı nedeniyle sırf sayfa silerek ilerlenmez. Koruma kararı tüm davranışlar veya ortak görseller için yeni lisans onayı değildir. |

Bu sınıflandırma sayfaya özgü görsel bağlarına ve önceki lisans bulgularına dayanır; tüm ana/layout ekranları ortak görselleri de kullanır. MIT lisanslı demo kaynak kodunun sırf demo olduğu için silinmesi gerekmez. Eski JSON/görsel CSV'leri ayrıntılı kaynak kaydıdır; yeni sayfa envanteri güncel dosya varlığıyla oluşturuldu. 151 görselin tamamının hash'i değişmemiştir.

Sidebar'da kalan demo grupları: UI Components 13 route; Prime Blocks bir yerel route ve dış bağlantı; Utilities ikon kataloğu ve PrimeFlex dış bağlantısı; Pages landing/login/CRUD/timeline ile korunan hata bağlantıları; Get Started documentation ve Figma/View Source dış bağlantıları. Hierarchy altındaki sayfaya yönlenmeyen örnekler ve grup başlıkları CSV'de ayrıca işaretlenir. Bu tur hiçbiri değiştirilmedi.

### Kesin G03 dosyaları ve menü değişikliği (onay bekliyor)

Eski G03 beş dosyalık aileydi. Yeni öneri **yalnızca üç demo sayfası**; servis ve JSON kaldırma kapsam dışıdır. Aynı aileyi korumak, keyfî yeni grup oluşturmayı ve ortak bayrak varlıklarına dokunmayı önler.

| Kaldırılması önerilen kesin dosya | Route / UI Components menü öğesi | SHA-256 |
|---|---|---|
| `DataLensAI.Web/src/pages/(main)/uikit/floatlabel/page.tsx` | `/uikit/floatlabel` — Float Label | `a438adaa626961c2f948327f24524df46c351c5c1ea788dadbec7be7e149ce66` |
| `DataLensAI.Web/src/pages/(main)/uikit/invalidstate/page.tsx` | `/uikit/invalidstate` — Invalid State | `8ee88666df2b543ef87f310613b5a2d396b48eb4ccf1876d5839dbbcf1b68d77` |
| `DataLensAI.Web/src/pages/(main)/uikit/input/page.tsx` | `/uikit/input` — Input | `d808fa34e6eb36ce7fc5ddadbae5d905f4a911452adf9b7f6962810bbcc81d2b` |

Tek düzenlenecek uygulama dosyası `DataLensAI.Web/src/layout/AppMenu.tsx` olacak; yalnızca bu üç öğe çıkarılacak. G01/G02 sonrası güncel hash: `ceae0c1229d05091e0f7aee0f078244c296dccca50b1a1589a5dd843fa566685`. Router, layout ve ortak CSS değişikliği önerilmiyor.

### Bağımlılık ve risk analizi

- Üç sayfa React state/effect ve PrimeReact form bileşenlerini kullanıyor; tek yerel çalışma zamanı importu `src/demo/service/CountryService.tsx`, diğer yerel importlar `@/types` tipleri. Sayfa bazlı SCSS importları yok. Tüm import ve ikon sınıfları güncel envanterde listelendi; PrimeReact/PrimeIcons paketleri silinmez.
- Float Label: CountryService importu satır 15, çağrısı 44. Invalid State: import 17, çağrı 44. İkisinde sayfaya özgü görsel veya harici URL bulunmadı. CountryService `getCountries()` metodu `/demo/data/countries.json` statik dosyasını okuyor; backend/SQL isteği değildir. Sayfalarda kullanılan ikonlar mevcut MIT PrimeIcons fontuna bağımlıdır; korunur.
- Input: CountryService importu 29, çağrı 107. Satır 139'da `/demo/images/flag/flag_placeholder.png`, 142'de yükleme hatası için harici PrimeFaces placeholder URL'si, 144'te dinamik `flag-${option.code.toLowerCase()}` sınıfı var. Bu bağ gizlenmez: sayfa kaldırılınca bu tüketici kalkar, görsel izin sorusu kendiliğinden kapanmaz.
- `main.tsx → Demos.scss → flags/flags.css → flags_responsive.png` zinciri ortak/globaldir. Table sayfası da `flag_placeholder.png` ve flag sınıflarını kullanıyor. **CountryService, countries.json, placeholder, sprite, flags.css, Demos.scss ve tüm tema/font dosyaları G03'te korunacak.** Servis/JSON üç sayfa kalkınca yetim kalsa da otomatik ek temizliğe dönüşmez.
- `App.tsx` glob'u her üç route'u üretir; silme sonrası mevcut NotFound fallback kullanılır. Başka bir sayfanın bu üç sayfaya doğrudan importu bulunmadı. Mevcut `/uikit/menu` özel route'u ve hata sayfaları korunur.
- Altı temel ekran + üç hata sayfası + ortak layout + API kartından başlayan **42 dosyalık yerel import grafiği yeniden kontrol edildi**; üç adaya ulaşan import yok. Backend/CSV/analiz modülleri değişmeyecek. Glob ile sayfaların bugün erişilebilir olması statik grafikten ayrı ele alındı.

**Risk: düşük; Input'un ortak bayrak bağı nedeniyle koşullu.** Düşük risk kararı yalnızca üç sayfa ve üç menü öğesiyle sınırlı öneri içindir; servis/JSON/görsel/CSS silmeye genişletilirse geçerli değildir. Statik inceleme, onay sonrası build ve tarayıcı testi yerine geçmez.

### G03'e özel geri alma ve test kapısı

1. Uygulamadan hemen önce üç sayfanın ve güncel menünün hash'lerini yeniden doğrula. G01/G02 dosyalarının yokluğunu ve menü öğelerinin geri gelmediğini kontrol et. Fark varsa dur ve yeniden incele.
2. `.local/step32-g03/backup/` altında **yalnızca bu dört dosyanın** byte kopyaları + hash manifesti oluştur; kopyaları doğrula. Korunacak dosyalar için ayrı hash listesi al. Geri alma G01/G02 yedeği veya toplu snapshot kullanmaz.
3. Gerçek Chrome düzeneğini değişmemiş mevcut dashboard'da doğrula. `http://localhost:5108/api/*` eşlemesi ve handler origin/path kontrolü korunacak; frontend `/src/api/` modülleri engellenmeyecek. Sağlık yanıtı ve kontrollü API hatası tarayıcıda simüle edilecek; gerçek backend/SQL çalıştırılmayacak.
4. Yalnızca onaylı üç sayfa + üç menü öğesini kaldır. `npm --prefix DataLensAI.Web test` ve `npm --prefix DataLensAI.Web run build` çalıştır; mevcut 187 test tabanını koru.
5. Chrome: altı temel ekran × açık/koyu tema × masaüstü/mobil = 24 kontrol; altı sidebar bağlantısı ve mobil menü; üç yeni + dört G01/G02 eski route için NotFound; hata sayfaları ve ikon kataloğu; font/ikon/logo/CSS/görsel 404, başarısız istek, JS hatası ve yatay taşma kontrolü. SPA HTTP 200 tek başına route testi değildir.
6. Table ve mevcut flag varlıkları/JSON'ları da kontrol et: Table'ın ülke/bayrak template'i, placeholder ve sprite yüklemesi; `countries.json` geçerli statik JSON olarak erişilebilir kalmalı. Bu kalan demo kontrolü SQL kullanmaz. Bilinen eski demo sorunuyla karşılaşılırsa G03 kaynaklı regresyondan ayır, kapsamı genişleterek düzeltme.
7. Gerçek uygulama/test/build hatasında yalnızca G03'ün dört dosyasını geri yükle; güncel hash bizim son yazdığımız menüyle uyuşmuyorsa kullanıcı değişikliğini ezmeden dur. G01/G02 korunacak. Test altyapısı arızasında ürün hatası iddiası kurma; durumu ve uygulanmış/geri alınmış dosyaları raporla, başka gruba geçme.
8. Son hash karşılaştırmasında kapsam dışı dosyalar aynı kalmalı. Git add/commit/push, migration, SQL, paket/algoritma değişikliği yok.

### GitHub öncesi zorunlu kararlar ve güvenli bitiş noktası

**Tüm demo rotalarını sıfırlamak yayın şartı değildir.** Zorunlu yayın kapısı, paylaşılacak dosyaların izin/bildirim durumunu ve güvenli yapılandırmayı netleştirmektir. Bu incelemedeki A sınıfı, kesin hukuki ihlal hükmü değil, proje için ihtiyatlı bir yayın kontrolüdür. Mevcut dokümanlar izin zincirinin tamamlanmadığını gösterir; yeni bir resmî lisans doğrulaması bu turda yapılmadı.

- Öncelik 1: izin zinciri eksik **demo görselleri** için tek dosya bazlı kapsam hazırla; doğrulama, bağımlı demo ailesiyle kaldırma veya özgün varlıkla değiştirme kararını al. Public dosya kullanılmasa da GitHub adayına ve production build'e girebilir. Yalnızca route/sidebar saklamak veya G03 yapmak çözüm değildir.
- Öncelik 1 (ayrı kapsam): aktif **30 ortak/hata görseli**. Önceki 27 ortak/tema/CSS kategorisine ek olarak Access/Error sayfalarının dört SVG'si bu koruma listesine girer; global sprite ise ortak kategoride olmasına rağmen 30 görsellik koruma listesinde değildir. Logolar, banner'lar, tema önizlemeleri, favicon ve hata SVG'leri için izin doğrulama/özgün değiştirme planı gerekir. Bunlar otomatik silinmez; altı temel ekran ve hata/tema altyapısı korunmalıdır.
- Öncelik 1: tamamlanan font/PrimeIcons/Sakai bildirimlerini koru; son paylaşım adayında gerçek config/.env/sırlar ve üretim çıktılarının dışlandığını tekrar kontrol et. Kök proje lisansı/telif sahibi kararı kullanıcıya aittir; bu tur LICENSE oluşturulmaz.
- Öncelik 2: istenirse G03 ile üç form demosunu sadeleştir. Sonrasında G04–G10'u otomatik peş peşe çalıştırma. A sınıfı görsel bağımlılık ailelerini, ortak görsel kararını ve gerekirse demo görünürlüğünü **tek sınırlı yayın hazırlığı planında**, kesin liste ve ayrı kullanıcı onayıyla birleştir. Bugün böyle bir toplu silme onayı istenmiyor.
- **Önerilen bitiş:** Görsel izin kararları kapanmış, bildirimler/config kapsamı doğrulanmış, ürünün altı ekranı ve sidebar'ı açık, test/build/Chrome kapıları geçmişse demo temizliğini durdur. Lisansı doğrulanmış veya belirsiz varlığa ihtiyaç duymayan, açıkça demo olarak ayrılmış kalan örnekler ertelenebilir. G03 dahi yayın için mutlak zorunluluk değildir; daha fazla küçük grup sırf listeyi bitirmek için açılmamalı.

Bu tur yalnızca dokümantasyon ve envanter güncellendi. G03 test/build/Chrome uygulanmadı; önceki G02 sonuçları yeni test sonucu değildir. **Beklenen uygulama onayı yalnızca yukarıdaki üç sayfa ve üç sidebar öğesi içindir; CountryService/JSON/varlık temizliği dahil değildir.**
