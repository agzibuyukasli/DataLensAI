# ADIM 36.1 — Nihai yayın engellerinin giderilmesi

**27 Kasım 2026 — Karar: CONDITIONAL READY.**

ADIM 36'da bulunan iki somut yayın konusu giderildi. Gerçek backend ile uçtan
uca test hâlâ bekleniyor; bu kontrol yapılmış sayılmıyor. Yeni bir somut kaynak
yayın engeli tespit edilmedi. Bu sonuç incelenen sürüm ve dağıtım kapsamı içindir.

## 1. İki fotoğraf için uygulanan çözüm

`nature10.jpg` ve `nature12.jpg` tüm src/public/tests ağaçlarında
yeniden kontrol edildi: statik/dinamik import, servis ve bileşen yolları,
CSS url(), JSON ve public URL üretiminde aktif tüketici bulunmadı.
PhotoService → photos.json zinciri galleria görsellerini kullanır; Overlay demo
sayfası sabit nature9.jpg kullanır. Dosya yönetimi JSON'undaki nature.jpeg
yalnız ilgisiz örnek dosya adıdır; kaldırılan JPEG'lere yol üretmez.

İki dosya byte kopyası ve SHA-256 doğrulamasından sonra kaldırıldı. Metadata
temizlenmedi; hak durumu kanıtsız yeniden lisanslanmadı. Tüketici bulunmadığı
için alternatif SVG veya bileşen/referans değişikliği gerekmedi.

| Kaldırılan dosya | Silme öncesi SHA-256 |
|---|---|
| `DataLensAI.Web/public/demo/images/nature/nature10.jpg` | `a3e872433cdcc406cfbe444d18bef0d9cf0e3c6c6efc2a8b908dc3d817839dfe` |
| `DataLensAI.Web/public/demo/images/nature/nature12.jpg` | `7527fa6184951f11848caa8747e1df63d9fc0584c5581d8319500a34d277e0ae` |

Yedekler `.local/step36-1/backup/` ve `.local/step36-1/manifest.json` altındadır;
fotoğraflar ve değiştirilen üç belgenin toplam beş yedeği doğrulandı. Bu alan
Git tarafından ignore edilir. Geri alma yalnız bu aşamanın iki fotoğrafını,
üç belge değişikliğini ve üç yeni dosyasını kapsayabilir; önceki başarılı
temizlikler ve marka varlıkları geri alınmaz. Geri alma gerekmedi.

## 2. Değiştirilen ve kaldırılan dosyalar

- Kaldırılan: yukarıdaki iki JPG; başka mevcut görsel silinmedi/değiştirilmedi.
- Eklenen: [tam frontend lisans dağıtımı](../DataLensAI.Web/public/third-party-notices/frontend-runtime-LICENSES.txt).
- Eklenen: [lisans metinleri ve hash eşlemesi](STEP36-1-LICENSE-MAP.csv).
- Eklenen: bu rapor.
- Güncellenen: [üçüncü taraf bildirimleri](THIRD-PARTY-NOTICES.md),
  [görsel karar CSV'si](STEP36-IMAGE-DECISIONS.csv),
  [ADIM 36 yayın raporu](STEP36-RELEASE-READINESS.md).

Uygulama kodu, paket/lockfile, README, .gitignore, backend, fontlar, ortak
CSS/layout, ikon kataloğu, hata illüstrasyonları ve yeni DataLens AI logoları
değişmedi. Kapsam dışında **581 mevcut Git adayı** SHA-256 karşılaştırmasıyla
aynı; önceki G01–G03, IMG01 ve BR01–BR04 korundu.

## 3. Eklenen lisans bildirimleri ve kaynaklar

Yeni tek dosyada **20 benzersiz tam metin** yer alır. Eşleme **25 paket/şablon
kaydı** içerir: lockfile'ın 23 production bağımlılık kaydı (tür bağımlılıkları
dahil muhafazakâr üst küme), Sakai ve Vite. PrimeIcons metni mevcut public
dosyasından kullanılır; yeniden çoğaltılmaz. Birebir aynı lisans metinleri tek
bölümde gösterilir; farklı telif sahiplerinin metinleri birleştirilip kısaltılmaz.

- **Sakai 10.1.0 MIT**: `LICENSE-SAKAI.md` ve doğrulanmış
  `cef0db541432b7fad962a72e7ee2fbbb187500dd` upstream kaydına ait
  önceden saklanmış resmî metin normalize karşılaştırmayla eşleşti.
  [Sürümün resmî kaynağı](https://github.com/primefaces/sakai-react/blob/cef0db541432b7fad962a72e7ee2fbbb187500dd/LICENSE.md).
  Bu tur yeni bir upstream indirmesi yapılmış sayılmadı; doğrulanmış yerel kayıt kullanıldı.
- **PrimeReact 10.9.9 / PrimeFlex 3.3.1 MIT**: kurulu paket sürümü lockfile ile,
  tam metinler mevcut docs/third-party kopyalarıyla eşleşti.
  [PrimeReact sürüm lisansı](https://raw.githubusercontent.com/primefaces/primereact/10.9.9/LICENSE.md),
  [PrimeFlex yerel tam kanıtı](third-party/PrimeFlex-3.3.1-LICENSE.txt).
- **react-transition-group 4.4.5 BSD-3-Clause**: telif, tüm koşullar ve
  disclaimer aynen eklendi. [Sürümün resmî tam lisansı](https://raw.githubusercontent.com/reactjs/react-transition-group/v4.4.5/LICENSE).
  Binary dağıtımda bu metnin dağıtım materyaline eklenmesi şartı karşılandı.
- React, React DOM, React Router/DOM, Chart.js, scheduler, Babel runtime,
  dom-helpers, prop-types, react-is, cookie, set-cookie-parser, loose-envify,
  js-tokens, object-assign, @kurkle/color ve ilgili tür kayıtlarının tam
  kurulu lisansları korundu; her kaydın sürümü ve kanıt dosyası eşleme CSV'sindedir.
- Vite'ın ürettiği runtime yardımcıları için **kurulu Vite 8.3.8'in tam lisans
  dosyası**, içindeki gömülü bağımlılık bildirimleriyle birlikte eklendi.
  Tüm build araçlarının kodu uygulamaya giriyor veya hepsi MIT diye genellenmedi.

Lisans/telif metinleri değiştirilmedi, yıl/sahiplik uydurulmadı. Mevcut Sakai,
PrimeReact/PrimeFlex docs metinleri, PrimeIcons 7.0.0 MIT ve 126 fontun yedi
sürüm grubunun tam OFL/Apache/telif bildirimleri korundu. Projeye özgü LICENSE
oluşturulmadı. Bu paket, DataLens AI özgün koduna lisans atamaz.

## 4. Production lisans ve görsel doğrulamaları

- Public lisans paketi build'de `dist/third-party-notices/frontend-runtime-LICENSES.txt`
  yoluna aynen kopyalandı: SHA-256 **`091c44a1d0fd4499566b886ab2275b9d7dd10c2b83044e27ea323ceaecc9eb66`**.
- Eşleme CSV'sindeki **25 kaydın her biri** için orijinal tam metin, public
  dosyasındaki byte aralığı ve dist byte aralığı birebir karşılaştırıldı.
  Kaynak/public/dist SHA-256 doğrulamaları başarılı. Bir metnin dosyada
  yalnız adının geçmesiyle yetinilmedi; tam metin doğrulandı.
- Yeni aggregate 124541 byte; mevcut PrimeIcons ve 14 font bildirim dosyasıyla
  production'da toplam **16 bildirim dosyası** var. 126 font hash'i ve
  yedi grubun repo/public/dist bildirim eşlemeleri yeniden doğrulandı.
- İki fotoğraf production'da **hem kesin dosya yolu hem içerik hash'iyle yok**.
  Diğer 140 kaynak görsel korunur: **A 4 özgün, B 107 MIT koşullarıyla,
  C 0 somut hak incelemesi bekleyen, D 29 isteğe bağlı unused aday**.
  Başka görsellerin ayrı lisans dosyasının olmaması otomatik yayın engeli sayılmaz.

Bu doğrulama mevcut frontend kaynak/production paketi içindir. Bağımsız bir
backend publish arşivi üretilmedi; gelecekte ayrıca binary dağıtılacak backend
paketinin NuGet bildirimleri o dağıtım üzerinde kontrol edilmelidir. Bu tur
backend kaynak veya binary dağıtımı değiştirilmedi.

## 5. Test, build ve Chrome sonuçları

| Kontrol | Sonuç |
|---|---|
| Frontend otomatik testleri | **187/187**, 0 başarısız / 0 skipped |
| Frontend production build | **Başarılı**, Vite 2,63 saniye |
| Chrome altı temel ekran × açık/koyu × masaüstü/mobil | **24/24** |
| Login/landing/access/error/notfound × tema/görünüm | **20/20** |
| Ek 320 px açık/koyu, logo, favicon, sidebar | Başarılı |
| Altı sidebar bağlantısı, G01–G03 yedi kaldırılmış rota | Başarılı; NotFound içeriğiyle doğrulandı |
| Media galleria, Overlay nature9, Table bayrak sprite/countries | Başarılı |
| İkon kataloğu, hata sayfaları, tema önizlemeleri | Başarılı |
| JS istisnası / HTTP kaynak hatası / başarısız istek | **0 / 0 / 0** |
| Backend testleri | **ADIM 36'daki 260/260 referansıdır; bu tur yeniden çalıştırılmadı** |
| Backend build | ADIM 36 başarılı sonucu referanstır; bu tur çalıştırılmadı |

Kaldırılan fotoğrafların aktif demo tüketicisi yoktu; aynı görsel ailesine
yakın ilgili Media/Overlay demo akışları ayrıca kontrol edildi. Yeni DataLens
AI logo/fav iconları, footer atfı, tema geçişi ve mobil hizalama başarılı.
Chrome gerçek tarayıcıdır, fakat **API yalnız localhost:5108/api/* için
tarayıcı içinde simüle edildi**; frontend /src/api/ modülleri engellenmedi.
Gerçek API süreci veya SQL bağlantısı başlatılmadı. Bu sonuç gerçek backend
uçtan uca testi değildir. Yerel test kanıtları `.local/step36-1/` altında ignore edilir.

## 6. Git yayın adayları ve güvenlik

Başlangıç **586** adaydan iki fotoğraf çıktı, üç yeni dosya eklendi:
**587 Git yayın adayı**, **0 tracked / 0 staged**. Mevcut üç belge değişikliği
aday sayısını artırmaz. Yeni dosyalar yalnız runtime lisans paketi, lisans
eşleme CSV'si ve bu rapordur. Git add/commit/remote/push çalıştırılmadı.

Gizli bilgi taraması tekrarlandı: credential/gerçek bağlantı bulgusu ve
uygunsuz aday yolu **0**. .local ve işlem yedekleri, Chrome profili, gerçek
.env/appsettings.Development.json, node_modules, bin/obj/dist ve test/log
çıktıları dışarıda; **14/14** temsili ignore kontrolü başarılı. İki gerçek
fotoğraf yedeğinin ve yeni manifestin ignore durumu ayrıca doğrulandı.
Örnek config'ler paylaşılabilir; dört CSV önceki onaylı sentetik örneklerdir.
Yeni lisans dosyasındaki upstream iletişim/telif kayıtları gerekli bildirimdir;
demo mail verileri reserved örnek alan adlarıdır, gerçek kullanıcı hesabı değildir.
Gizli değerler rapora yazılmadı. Pattern taraması mutlak sır yokluğu garantisi değildir.

Npm/NuGet güvenlik sorguları bu tur yeniden yapılmadı; ADIM 36'nın sıfır bilinen
açık sonucu referanstır ve tüm paket/lockfile hash'leri değişmedi. Paket
kurulmadı, güncellenmedi veya otomatik audit fix yapılmadı.

## 7. Kalan somut yayın engelleri

**Bu kapsamda tespit edilen iki engel kapandı; yeni somut engel bulunmadı.**
İki fotoğraf dağıtımdan çıktı, eksik tam lisans/telif metinleri production'a
eklendi ve hash ile doğrulandı. Diğer 29 unused görsel/demo temizliği zorunlu
değil; yeni bir silme grubu başlatılmadı. Projenin kendi lisansını seçmek,
README'deki eski aşama ifadelerini daraltmak ve portföy ekran görüntülerini
hazırlamak ayrı kullanıcı kararlarıdır. Proje bütünü henüz MIT ilan edilmedi.

## 8. Nihai karar ve kalan gerçek backend doğrulaması

**CONDITIONAL READY — gerçek backend uçtan uca testi dışında incelenen yayın
hazırlığı tamamlandı.** Gerçek API ile sağlık ve dört analiz akışı henüz
çalıştırılmadı. [ADIM 36'daki güvenli test planı](STEP36-RELEASE-READINESS.md)
geçerlidir: ayrı onayla gerçek HTTP analizleri; SQL health ve metadata yazan
pozitif upload için açık etki/onay; otomatik kayıt silme, migration veya DB
reset yok. Gerçek backend doğrulaması ayrıca tamamlanıp raporlanmalıdır.

Bu tur SQL'e bağlanılmadı, backend değiştirilmedi, migration/Git işlemi
yapılmadı. ADIM 37'ye geçilmedi; sonraki işlem için kullanıcı onayı beklenir.
