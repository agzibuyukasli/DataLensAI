# Üçüncü taraf kaynak ve lisans incelemesi

> **Güncel durum — ADIM 36.1 (27 Kasım 2026):** İki tüketicisiz fotoğrafın
> kaldırılması ve frontend production bildirimlerinin tamamlanması onaylandı.
> Aşağıdaki eski aşama değerlendirmeleri tarihsel kayıttır. Güncel sonuç ve testler
> [ADIM 36.1 raporunda](STEP36-1-RELEASE-FIXES.md), görsel kararları
> [güncel CSV'de](STEP36-IMAGE-DECISIONS.csv) yer alır.
>
> Tam production metinleri:
> [frontend runtime lisans paketi](../DataLensAI.Web/public/third-party-notices/frontend-runtime-LICENSES.txt),
> mevcut [PrimeIcons 7.0.0 MIT](../DataLensAI.Web/public/third-party-notices/PrimeIcons-7.0.0-MIT.txt)
> ve [font bildirimleri](licenses/README.md).
> Yeni runtime dosyası Sakai 10.1.0'ın doğrulanmış upstream lisansını ve kurulu,
> lockfile ile eşleşen paketlerin tam metinlerini içerir. React Transition Group
> 4.4.5'in BSD-3-Clause telif, koşul ve sorumluluk reddi aynen korunur.
> Mevcut lisanslar kısaltılmaz; birebir aynı metinler tek bölümde birleştirilir.
> Tür paketleri de dahil muhafazakâr bağımlılık üst kümesi ve Vite'ın ürettiği
> runtime yardımcıları için Vite'ın tam lisans/bildirim dosyası korunur; bu liste
> tüm build araçlarının uygulamayla dağıtıldığı anlamına gelmez.
> [Sürüm, kaynak, bölüm byte aralığı ve SHA-256 eşlemesi](STEP36-1-LICENSE-MAP.csv)
> kaynak/public/dist doğrulamasını yeniden yapmaya olanak verir. `node_modules`
> ve `dist` Git'e eklenmez; `public/third-party-notices/` Vite build ile çıktıya
> aynen kopyalanır. Gelecekte paket sürümü değişirse eşleme yeniden üretilmelidir.
> Sakai, PrimeReact ve PrimeFlex'in repo lisansları, PrimeIcons ve 126 fontun
> mevcut bildirimleri korunur. Projenin kendisi için yeni LICENSE oluşturulmadı.

> **Güncel durum — ADIM 31.4:** 126 fontun yedi sürüm grubu için tam resmî
> OFL/Apache metinleri ve gömülü telifler eklendi; repo/public dosya eşlemesi
> tamamlandı. [Font bildirimleri](licenses/README.md),
> [126 dosyanın eşlemesi](font-license-map.csv) ve
> [görsel izin raporu](IMAGE-LICENSE-REVIEW.md) günceldir. Fotoğraf/marka/SVG
> izin zinciri hâlâ açık; aşağıdaki eski aşama sonuçları tarihsel kayıttır.

**ADIM 31.1 / 31.2 — 22 Kasım 2026.** Yalnızca inceleme ve dokümantasyon yapıldı.

> **Güncel durum — ADIM 31.3:** PrimeIcons **7.0.0 MIT** npm paketi bütünlük,
> lisans ve audit doğrulamasından sonra kuruldu. 8.0.2 aşağıda tarihsel inceleme
> olarak tutulur; artık kullanılan sürüm değildir. Testler 187/260 başarılı;
> gerçek Chrome ikon ve akış kontrolleri geçti. Ayrıntılı sonuç bu dosyanın sonunda.
Bu rapor doğrulanan yerel dosyaları, resmî şartları ve açık kalan yorumları ayırır;
koşulsuz dağıtım izni veya tüm bağımlılıklar için hukuki uygunluk onayı değildir.

## Kanıt ve kapsam

- [package.json](../DataLensAI.Web/package.json), [package-lock.json](../DataLensAI.Web/package-lock.json)
  ve kurulu paketlerin package.json / LICENSE / NOTICE dosyaları karşılaştırıldı.
- Lockfile'da **115 paket kaydı**, bu Windows kurulumunda **53 kurulu paket** var;
  62 kayıt diğer platform/isteğe bağlı paketleri de kapsar. Kurulu sürümlerde lockfile
  uyuşmazlığı yok. **16 doğrudan frontend bağımlılığı** ve backend/test projelerinin
  **10 doğrudan NuGet referansı** incelendi.
- [npm envanteri](npm-license-inventory.csv): doğrudan/dolaylı ayrımı, lock lisansı,
  kurulu lisans beyanı ve bulunan bildirim dosyaları. Kurulu olmayan paketlerde
  yalnızca lockfile beyanı doğrulandı; paket metni okunmuş sayılmaz.
- [NuGet envanteri](nuget-direct-license-inventory.csv): yerel önbellekteki ilgili
  `.nuspec` dosyasının lisans ifadesi. NuGet dolaylı bağımlılıklarının tamamı bu
  çalışmada incelenmedi. Bir metadata beyanı, varsa paket içindeki ek şartların yerine geçmez.
- [Varlık değerlendirmesi](ASSET-REVIEW.md), [dosya envanteri](asset-inventory.csv),
  [font metadatası](font-inventory.csv), [ikon kullanımları](icon-usage.csv) ve
  [temizlik adayları](unused-asset-candidates.csv) birlikte okunmalıdır.

## Doğrulanan doğrudan frontend bağımlılıkları

Aşağıdaki kanıt yolları `DataLensAI.Web/node_modules/` dizinine göredir. Bu dizin
Git'e eklenmez; dosya adları yeniden kurulumda denetlenebilmesi için belirtilmiştir.

| Paket / sürüm | Kurulu lisans / kanıt |
|---|---|
| React / React DOM 19.3.1 | MIT; `react/LICENSE`, `react-dom/LICENSE` |
| PrimeReact 10.9.9 | MIT; `primereact/LICENSE.md`; [saklanan metin](third-party/PrimeReact-10.9.9-LICENSE.txt) |
| PrimeFlex 3.3.1 | MIT; `primeflex/LICENSE.md`; [saklanan metin](third-party/PrimeFlex-3.3.1-LICENSE.txt) |
| PrimeIcons 7.0.0 (güncel) | MIT; `primeicons/LICENSE`; [korunan metin](third-party/PrimeIcons-7.0.0-MIT.txt). Önceki 8.0.2 kaydı aşağıda tarihseldir. |
| Chart.js 4.6.1 | MIT; `chart.js/LICENSE.md` |
| React Router DOM 7.18.5 | MIT; `react-router-dom/LICENSE.md` |
| react-transition-group 4.4.5 | **BSD-3-Clause**; `react-transition-group/LICENSE` |
| Vite 8.3.8 | MIT beyanı; `vite/LICENSE.md` içindeki diğer paket bildirimleri de korunmalı |
| @vitejs/plugin-react 6.3.0 | MIT; `@vitejs/plugin-react/LICENSE` |
| Sass 1.108.2 | MIT; `sass/LICENSE`; gömülü bildirimler göz ardı edilmemeli |
| TypeScript 7.0.2 | **Apache-2.0**; `typescript/LICENSE`, `typescript/NOTICE.txt` |
| @types/node 24.19.2 | MIT; `@types/node/LICENSE` |
| @types/react 19.3.0 | MIT; `@types/react/LICENSE` |
| @types/react-dom 19.3.0 | MIT; `@types/react-dom/LICENSE` |
| @types/react-transition-group 4.4.12 | MIT; `@types/react-transition-group/LICENSE` |

Güncel lock lisans dağılımı: MIT 77; Apache-2.0 22; MPL-2.0 12; BSD-3-Clause 2;
ISC 1; 0BSD 1. Bu sayılar lisans ifadeleridir,
115 paketin hepsinin tüm kaynak/binary bildirimleri denetlenmiş anlamına gelmez.
Örneğin kurulu `@rolldown/binding-win32-x64-msvc` MIT beyan eder ancak paket kökünde
ayrı lisans dosyası bulunamadı; binary dağıtılacaksa ana paketin bildirimleri de incelenmeli.

`lightningcss` ve platform paketleri MPL-2.0 beyan eder; kurulu `lightningcss/LICENSE`
ve `lightningcss-win32-x64-msvc/LICENSE` okundu. MPL dosya düzeyindedir: bu dosyaların
şartları korunarak başka lisanslı özgün uygulama koduyla bir arada bulunabilir.
Build aracının kullanılması tek başına DataLens AI kodunu MPL yapmaz; MPL bileşenini
veya değiştirilmiş halini dağıtmak ayrıca kaynak/bildirim yükümlülükleri doğurabilir.
Kaynak: [Mozilla MPL FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/).

## Backend lisans beyanları

Yerel NuGet `.nuspec` dosyalarına göre Microsoft.ML 5.0.1, EF Core Design/SQL Server
10.0.14, System.Security.Cryptography.Pkcs 10.0.13, Swashbuckle.AspNetCore 10.2.3,
Microsoft.NET.Test.Sdk 17.14.1 ve Microsoft.AspNetCore.Mvc.Testing 10.0.14 **MIT**
beyan eder. CsvHelper 33.1.0 **MS-PL OR Apache-2.0**; xunit 2.9.3 ve
xunit.runner.visualstudio 3.1.4 **Apache-2.0** beyan eder.
Her paketin `.nuspec` adı ve sürümü [NuGet CSV envanterinde](nuget-direct-license-inventory.csv)
yer alır. CsvHelper'ın alternatif lisanslarından Apache-2.0 yolu, MIT özgün kodla
birlikte kullanım için değerlendirilebilir; bileşenin kendi lisansı MIT'ye çevrilmez.

## Sakai şablonu ve atıf

Yerel [LICENSE-SAKAI.md](../DataLensAI.Web/LICENSE-SAKAI.md) MIT metni ve
2018–2022 PrimeTek telifini içerir. [SAKAI-SOURCE.json](../DataLensAI.Web/SAKAI-SOURCE.json)
Sakai React 10.1.0 ve `cef0db541432b7fad962a72e7ee2fbbb187500dd` kaynak commit'ini kaydeder.
[Resmî Sakai deposu](https://github.com/primefaces/sakai-react) ve
[resmî Sakai duyurusu](https://www.primefaces.org/blog/sakai-free-react-admin-template/)
MIT niteliğini doğrular. ADIM 31.1'de tam commit dosyası yeniden alınamamıştı.
ADIM 31.2'de resmî raw kaynaktan indirildi: yerel lisansla ham hash farklı olsa da
BOM/satır sonu ve sondaki boşluklar normalize edilince lisans metni aynıdır.
Kaydedilen commit'in `public/demo/data/icons.json` dosyası da indirildi ve yerel
katalogla SHA-256 birebir eşleşti. İnceleme kopyaları yalnızca ignore edilen `.local/` altındadır.

Sakai kodunun önemli kısımlarını paylaşırken telif ve tam MIT metni korunmalı.
UI'da görünür bir footer logosu bulundurma zorunluluğu MIT metninde yoktur;
footer/banner ile lisans bildirimi birbirinin yerine geçmez. Kaynak kaydı ve Vite
uyarlaması açıklamasını korumak kaynak izlenebilirliği için önerilir. MIT metni
üçüncü taraf marka hakkı veya kaynağı açıklanmamış her fotoğraf için ayrı izin kanıtı değildir.

## PrimeIcons 8.0.2 — ADIM 31.1/31.2 tarihsel bulguları

1. Kurulu `primeicons/package.json` ve lock kaydı 8.0.2'yi gösterir; lisans alanı
   `SEE LICENSE IN LICENSE.md` değeridir. [Saklanan lisans kopyası](third-party/PrimeIcons-8.0.2-LICENSE.md)
   kurulu metinle aynı olup **MIT değildir**.
   Kopya SHA-256 karşılaştırması geçti. Lock kaydı resmî npm registry URL'si ve
   integrity değeri içerir; tarball yeniden indirilmediği için bu turda registry
   artifact'iyle bağımsız dosya/içerik doğrulaması yapılmış sayılmaz.
2. Paket metni birey/öğrenci ve ticari olmayan açık kaynak projelerini Community
   uygunluğu kapsamında anar; yıllık yenileme, geçerli anahtar ve geliştirme için
   yeniden dağıtımda OEM sınırı da içerir. Ücretsiz uygunluk sınırsız yeniden lisanslama değildir.
3. [Resmî Community özeti](https://primeui.dev/licenses/community) bireysel uygunluğu,
   PrimeIcons kapsamını ve eski MIT sürümlerinin açık kaynak kullanımını açıklar.
   Geçerli anahtar/yenileme yükümlülüğünü kaldırmaz. Arşivlenmiş GitHub deposundaki
   MIT sürüm, kurulu 8.0.2 paketinin lisansı yerine kullanılamaz.
4. [Bağlayıcı Community ek sözleşmesi ve Genel Şartlar](https://primeui.dev/eula/community)
   §3.3 uygulama dağıtımını üçüncü kişilerin yazılımla geliştirme yapmasını sağlayan
   yeniden dağıtımdan ayırır. Genel Şartlar §6.1, §6.4 kütüphane kaynaklarının
   paylaşımı ve bildirim/anahtarların kaldırılmasına sınırlar getirir. Bunlar özgün
   DataLens AI kaynak kodunun tamamı için otomatik bir yasak olarak yorumlanmadı.

### Bu portföy için sonuç ve belirsizlik

DataLens AI, kütüphane/SDK değil bir uygulamadır; bu ayrım önemlidir. Kendi uygulama
kaynaklarını ve bağımlılık manifestini paylaşmakla PrimeIcons kaynak/font/SVG'lerini
depolayıp başkalarına geliştirme amacıyla dağıtmak aynı işlem değildir. Bu bir kapsam
değerlendirmesidir; mevcut metinlerde bu GitHub portföy senaryosu için açık istisna bulunamadı.

`node_modules` ignore edilir; ancak bunun tek başına lisans sorununu çözdüğü söylenemez.
Build çıktısı ikon fontunu içerir. Geçerli Community edinimi/yenilemesi burada
doğrulanmadı; hiçbir anahtar aranmadı veya kopyalanmadı. Bir anahtar gerekmiyormuş
gibi davranılmadı; lisans mekanizmaları değiştirilmedi.

**Yayın öncesi karar:** 8.0.2 için uygulama kaynağı + manifest paylaşımı ve varsa
host edilen build dağıtımının kapsamı PrimeTek'ten yazılı olarak netleştirilmeli;
alternatif olarak kullanıcı onayıyla lisansı doğrulanmış MIT sürüm/ikon seçeneği
ayrı uyumluluk testleriyle değerlendirilmelidir. Ticari olmayan portföy olmak
tek başına kesin izin kanıtı değildir. Bu incelemede sağlayıcıya mesaj gönderilmedi.

## Fontlar ve görseller

Önceki açık madde kısmen netleşti: tema fontlarının **126/126** dosyası kurulu
PrimeReact `resources/themes` karşılığıyla SHA-256 düzeyinde eşleşti. WOFF ve WOFF2
name tabloları okundu; aile, sürüm, telif ve lisans bağlantısı [font CSV'sinde](font-inventory.csv).

| Aile / sayı | Yerel kanıt | Doğrulanan lisans ve resmî kaynak |
|---|---|---|
| Inter / 50 | Variable 4.000; statik 3.012, 3.015, 3.019; metadata OFL beyanı | OFL 1.1; [v4.0 lisansı](https://github.com/rsms/inter/blob/v4.0/LICENSE.txt), [v3.19 lisansı](https://github.com/rsms/inter/blob/v3.19/LICENSE.txt) |
| Poppins / 16 | 4.004; 2020 Poppins Project Authors, metadata OFL URL | OFL 1.1; [resmî metin](https://github.com/google/fonts/blob/main/ofl/poppins/OFL.txt) |
| Lato / 12 | 1.104; 2010–2011 tyPoland Lukasz Dziedzic; Reserved Font Name Lato; metadata OFL | OFL 1.1; [aile lisansı](https://github.com/google/fonts/blob/main/ofl/lato/OFL.txt) |
| Roboto / 48 | 2.137 / 2017; Copyright 2011 Google; metadata Apache URL | **Apache-2.0**; [Roboto 2 lisansı](https://github.com/googlefonts/roboto-2/blob/main/LICENSE) |

Güncel Roboto ailesinin farklı lisansı bu eski dosyalara uygulanmadı. PrimeReact
MIT metni fontların OFL/Apache şartlarının yerine geçmez. Lisans ailesi belirlendi;
yeniden dağıtım için tam metin/teliflerin uygun yerde bulunması hâlâ tamamlanmalıdır.

[OFL §2 ve §5](https://openfontlicense.org/open-font-license-official-text/) fontla
birlikte telif/lisansın korunmasını ve fontun OFL altında kalmasını ister; uygulama
koduna OFL zorunluluğu getirmez. Roboto ve Apache bağımlılıkları için
[Apache-2.0 §4](https://www.apache.org/licenses/LICENSE-2.0) lisans kopyası, ilgili
bildirimler ve varsa NOTICE şartlarını düzenler. Sadece URL veren metadata tam
lisans metninin dağıtımı için yeterli kabul edilmedi.

Fotoğraflar ve bazı SVG/marka varlıkları Sakai'den gelmiş olsa da dosya başına
fotoğrafçı/lisans/mülkiyet zinciri doğrulanamadı. Lisansları belirsiz sınıfta kaldı;
ne kesin izinsiz oldukları ne de tamamının MIT olduğu sonucuna varıldı.
Dosyalar ve öneriler [varlık raporundadır](ASSET-REVIEW.md).

## Korunacak bildirimler ve yerleri

| Konum | Gereken / önerilen işlem ve dayanak |
|---|---|
| Sakai kaynakları ve depo | `LICENSE-SAKAI.md`, mevcut telif başlıkları ve kaynak kaydı korunmalı. Dayanak: yerel Sakai MIT metni. |
| MIT paket kopyaları / build dağıtımı | İlgili MIT metni ve telifler dağıtımın bildirimlerinde tutulmalı; `docs/third-party/` mevcut kopyaları korunmalı. Dayanak: ilgili paket LICENSE dosyaları. |
| BSD bileşenlerinin binary dağıtımı | Copyright, şartlar ve sorumluluk reddi dağıtım belgelerinde korunmalı; isimlerle izinsiz destek beyanı yapılmamalı. Dayanak: `react-transition-group/LICENSE`. |
| Apache bileşenleri / Roboto | Apache metni, ilgili telifler ve varsa NOTICE dağıtımda korunmalı; değişiklikler varsa belirtilmeli. Dayanak: Apache §4, `typescript/NOTICE.txt`, Roboto metadatası. |
| `public/themes` fontları | Sürüme uygun OFL/Apache metinleri ve font telifleri fontlarla birlikte erişilebilir olmalı. Dayanak: OFL §2/5, Apache §4. Kök MIT fontları yeniden lisanslamaz. |
| PrimeIcons 7.0.0 | MIT telif ve tam metin repo/build dağıtımında korunmalı. 8.0.2 eski metni tarihsel kayıt olarak korunur; yeni paketin lisansı yerine kullanılamaz. |
| Demo fotoğraf / SVG | Sahibi/lisansı doğrulanırsa gerekli atıf dosyanın dağıtımıyla birlikte taşınmalı; doğrulanamazsa onayla kaldırma/değiştirme değerlendirilmeli. Dayanak: izin kanıtının eksikliği. |

Bu aşamada font klasörlerine lisans kopyası eklenmedi, ikon değiştirilmedi ve
varlıklar silinmedi. Dokümandaki öneriler sonraki işlem için onaya sunulur.

## Özgün kod için MIT değerlendirmesi

MIT, DataLens AI'nin özgün C#/TypeScript kodu için uygun bir adaydır. MIT, BSD,
Apache, ISC/0BSD bağımlılıklarının kendi şartları korunarak birlikte kullanılması
özgün kodun MIT olmasını genel olarak engellemez. MPL bileşenleri kendi dosya
kapsamında kalır; fontlar OFL/Apache altında kalır. Bu, bileşenleri MIT'ye
yeniden lisanslamak anlamına gelmez. Dayanaklar: yukarıdaki paket dosyaları,
Apache §4, Mozilla FAQ ve OFL §5.

ADIM 31.3'te PrimeIcons özel lisans sorunu gerçek MIT sürümüne geçilerek giderildi.
Fontlar ve belirsiz görseller nedeniyle **bütün depo ve build çıktısı sınırsız MIT
kapsamındadır** denmemelidir. Onay verilirse kök MIT metninde
özgün kod kapsamı ve üçüncü taraf istisnaları açık tutulmalıdır; telif sahibi adı
kullanıcı tarafından belirlenmelidir. Bu aşamada kök LICENSE oluşturulmadı.

## GitHub öncesi işlemler

**Mevcut varlıklarla yayın için gerekli:** Tutulan fontların tam lisans/teliflerini taşımak;
belirsiz fotoğraf/SVG için izin kanıtı edinmek veya onaylı kaldırma/değiştirme yapmak;
mevcut telifleri korumak. Her madde yukarıdaki lisans/kanıt eksikliğine dayanır.

**Açık kaynak MIT ilanı için gerekli:** Kullanıcının lisans ve telif sahibi onayı,
üçüncü taraf kapsam ayrımı. Kök LICENSE oluşturulması kaynakları GitHub'a teknik
olarak koymanın koşulu değildir, ancak MIT lisanslı proje diye sunmanın öncesinde gereklidir.

**İsteğe bağlı:** Lisansı zaten açık olan demo kodlarını sadeleştirmek, görünür
Sakai markasını özgün markayla değiştirmek, bildirim üretimini CI'a eklemek ve
dağıtım artifact'i özelinde tam dolaylı lisans denetimi yapmak. Yeni varlık veya
paket değişiklikleri ayrı kullanıcı onayı ve uygun test gerektirir.

ADIM 31.3, yalnızca PrimeIcons sürüm değişikliği için kullanıcı onayıyla aşağıdaki
doğrulanmış sonuçları ekler; yukarıdaki eski kurulum değerlendirmesi geriye dönük değiştirilmez.

## ADIM 31.2 — minimum değişiklikli geçiş kararı

[Uygulama planı](ICON-ASSET-TRANSITION-PLAN.md),
[sınıf/satır listesi](primeicons-occurrences.csv),
[SVG eşleme adayları](primeicons-mapping-plan.csv) ve
[görsel/sayfa bağlantıları](image-page-usage.csv) eklendi. Kaynakta 29 dosyada 93
sabit glyph sınıfının 396 başvurusu var; yardımcı sınıflar ayrıca 150 başvuru.
261 adlık dinamik katalogla birleşim 262 farklı glyph'tir. Sayılar görünür DOM
ikon adedi değil, statik kaynak taramasıdır.

### İzin verici alternatifler

- **PrimeIcons 7.0.0:** [Resmî tag LICENSE](https://github.com/primefaces/primeicons/blob/7.0.0/LICENSE)
  ve [package.json](https://github.com/primefaces/primeicons/blob/7.0.0/package.json)
  MIT gösterir. Resmî CSS ile 93/93 sabit ve 261/261 dinamik ad eşleşti. Aynı
  string/CSS sözleşmesini koruduğu için en az kaynak değişikliği adayıdır. Gerçek
  npm artifact'i kurulmadı/denetlenmedi; tarball lisansı, integrity, güvenlik ve
  görsel regresyonlar onaylı uygulama aşamasında ayrıca doğrulanmalıdır. 7'nin MIT
  metni mevcut 8.0.2'ye uygulanamaz; gerçek sürüm değişikliği gerekir.
- **Lucide React:** [Resmî lisans](https://lucide.dev/license) genel **ISC**,
  belirtilen Feather türevlerinde **MIT** içerir. Tamamı MIT diye sunulamaz.
  İzin verici bir SVG alternatifi olabilir; iki telif/bildirim kapsamı da korunur.
- **Tabler Icons React:** [Resmî LICENSE](https://github.com/tabler/tabler-icons/blob/main/LICENSE)
  MIT'dir. MIT tercihi için SVG alternatifidir. Uygulama öncesi seçilecek npm
  sürümünün lisansı/React peer bilgisi ayrıca doğrulanmalıdır.

SVG seçenekleri Sakai'nin `<i className>` ve `icon?: string` alanlarının yerine
kendiliğinden geçmez. Mevcut PrimeReact IconType alanları ReactNode destekler;
yerel sidebar/dashboard modelleri ise uyarlama ister. Plan, 81 anlamsal doğrudan
aday ve 12 marka/dolgu/animasyon/anlam kararı tanımlar. Bu henüz export adları
doğrulanmış, kurulup derlenmiş bir SVG geçişi değildir.

### Manifest, doğrudan kopya ve build ayrımı

`git ls-files --stage` boş: henüz hiçbir dosya takip edilmiyor. Paket manifesti ve
lockfile adaydır; PrimeIcons npm CSS/font/ham SVG dosyaları node_modules altında
ignore edilir. Buna karşın public tema CSS/fontları, demo/layout görselleri,
favicon, bayrak sprite'ı ve ikon JSON'u doğrudan kopyalanmış aday varlıklardır.
Paket adını/sürümünü yazmak, paketin font/SVG kodunu depoya koymakla aynı işlem
değildir; build dağıtımı ise fontu içerebildiğinden ayrıca değerlendirilir.

**Önemli ayrıntı:** `public/demo/data/icons.json` 261 ikonun 554 vektör path kaydını
içerir; sadece ad listesi değildir. Dosyanın kendi metadata'sı MIT beyan eder ve
kaydedilen Sakai commit'iyle birebir eşleşmiştir. Bu eski katalog mevcut 8.0.2
paketinden alınmış gibi gösterilmemeli; MIT kaynak/telifleriyle ele alınmalıdır.
Sakai/PrimeTek tam MIT bildirimi korunmalıdır. PrimeIcons 8.0.2'nin özel lisans
belirsizliği bu katalog için otomatik lisans hükmü olarak uygulanmadı.

### Bildirim düzeni ve önerilen sıra

Plan; `docs/third-party/` altında Sakai, seçilen gerçek ikon sürümü, font aileleri,
paketler ve görseller için ayrı kaynak/telif kayıtları; build dağıtımında ise
`public/third-party-notices/` altında erişilebilir kopyalar önerir. **Bu dizinler
ve yeni lisans metinleri bu turda oluşturulmadı.**

Font tarafında Inter/Poppins/Lato için sürüme uygun telif/RFN + tam **OFL.txt**;
Roboto 2.137 için **Apache-2.0 LICENSE.txt**, telif ve varsa özgün **NOTICE.txt**
gereksinimi değerlendirilmelidir. Dayanak: yerel font metadatası, OFL §2/5 ve
Apache §4; dosya ailesiyle eşleşmeyen güncel lisans kullanılmamalıdır.

Önerilen sıra: kullanıcı onayı → MIT 7.0.0 artifact/lisans/güvenlik doğrulaması →
uygunsa gerçek sürüm geçişi → font bildirimlerini tamamlama → belirsiz görselleri
kanıtla koruma veya onayla hedefli temizleme → test/build/tema/mobil kontrolleri →
son aday dosya incelemesi. MIT 7 seçeneği uygun bulunmazsa Tabler SVG geçişi ayrı
onaya sunulur. Yeni paket veya kaynak değişikliği bu belgede uygulanmış değildir.

## ADIM 31.3 — doğrulanan gerçek geçiş sonucu

Kullanıcı onayıyla **yalnızca primeicons 8.0.2 → 7.0.0** değiştirildi. Yukarıdaki
ADIM 31.2 planı tarihsel hazırlıktır; bu bölüm uygulama sonucudur. Lucide/Tabler
kurulmadı; ikon sınıfları, sidebar, analiz ekranları ve backend kodları değişmedi.

### Paket, lisans ve bütünlük

| Kontrol | Sonuç |
|---|---|
| Registry artifact | `https://registry.npmjs.org/primeicons/-/primeicons-7.0.0.tgz` |
| Sürüm / lisans | Registry metadata + tarball package.json: **7.0.0 / MIT** |
| Integrity | Tarball SHA-512 = registry `dist.integrity` = npm pack integrity = son lockfile integrity |
| İkinci kontrol | Tarball SHA-1 = registry `dist.shasum` |
| Resmî tag karşılaştırması | Tarball LICENSE ve CSS, resmî GitHub `7.0.0` tag metinleriyle normalize edilince aynı |
| Yayımlanmış içerik | 323 dosya; 5 font biçimi, 313 raw SVG, CSS ve kaynak bildirimleri; kurulum script'i/çalışma bağımlılığı yok |
| Mevcut sınıflar | npm tarball CSS'inde **93/93 sabit**, **261/261 katalog adı** mevcut; toplam 314 CSS glyph sınıfı |
| Public/src içinde eski kopya | Eski 8.0.2 paketinin dosya hash'leriyle birebir eşleşen dosya **0** |

Tam integrity değeri:

```text
sha512-jK3Et9UzwzTsd6tzl2RmwrVY/b8raJ3QZLzoDACj+oTJ0oX7L9Hy+XnVwgo4QVKlKpnP/Ur13SXV/pVh4LzaDw==
```

Kaynaklar: gerçek registry metadata/tarball, kurulu `node_modules/primeicons/LICENSE`,
[resmî tag LICENSE](https://github.com/primefaces/primeicons/blob/7.0.0/LICENSE),
[resmî tag CSS](https://github.com/primefaces/primeicons/blob/7.0.0/primeicons.css).
Hash taraması, biçimi değiştirilmiş her olası kopyayı dışlama garantisi değildir;
kaynak başvuruları ve MIT katalog provenance kontrolüyle birlikte değerlendirilmiştir.

### Kontrollü değişiklik ve bildirimler

`npm install primeicons@7.0.0 --save-exact --ignore-scripts --no-audit --no-fund
--offline --cache .setup/npm-cache` ile önceden doğrulanmış cache kullanıldı;
yalnızca bir kurulu paket değişti. package.json tam 7.0.0'a sabitlendi. Lockfile'ın
yalnızca kök primeicons bağımlılığı ve primeicons paket girdisi değişti. npm'nin
budamak istediği iki ilgisiz optional metadata kaydı önceki haliyle korundu;
başka sürüm/girdi değişikliği bırakılmadı. `npm ls --depth=0` uyumsuzluk bildirmedi.

**Copyright (c) 2018–2021 PrimeTek** ve tam MIT metni değiştirilmeden:

- [Repo bildirimi](third-party/PrimeIcons-7.0.0-MIT.txt)
- [Frontend public bildirimi](../DataLensAI.Web/public/third-party-notices/PrimeIcons-7.0.0-MIT.txt)
- Production build'de `dist/third-party-notices/PrimeIcons-7.0.0-MIT.txt`

Bu üç kopya kurulu paketin LICENSE hash'iyle eşleşti. Bunlar üçüncü taraf
bildirimleridir; özgün proje için kök LICENSE oluşturulmadı. Sakai, eski 8.0.2
inceleme metni ve mevcut diğer telif kayıtları silinmedi. MIT ikon kataloğu
`public/demo/data/icons.json` önceki hash'iyle korunmuştur.

### Test, audit ve Chrome

- Frontend **187/187 test**, production build başarılı.
- Backend **260/260 test**, build **0 hata / 0 uyarı**.
- Gerçek son lockfile ile `npm audit`: 115 paket kaydı için **0 açık**
  (info/low/moderate/high/critical hepsi 0). Bu sonuç bilinen advisory taramasıdır;
  eski sürüme sürekli bakım veya gelecekte açık çıkmama garantisi değildir.
- Gerçek Chrome: dashboard/upload/kalite/istatistik/MAD/PCA, açık/koyu tema ve
  masaüstü/mobil kombinasyonlarında **24 kontrol durumu**; 6 sidebar yönlendirmesi;
  93 sabit glyph kodu/font doğrulaması geçti. Ağdan gelen gerçek WOFF2, 7.0.0
  dosyasının hash'iyle eşleşti. Mobil sidebar animasyonunun tamamlanması beklenerek
  görüntüler alındı; ikon kaybı, JS hatası veya yatay taşma görülmedi.
- Var olan Chrome akış betikleri: **71 kontrol başarılı**. Geçerli upload yanıtı
  tarayıcıda taklit edildi; gerçek kalıcı metadata INSERT'i yapılmadı. Analizler
  yalnızca sentetik dosyalarla çalıştı; SQL Server'a yazılmadı.

Eski 8 ve yeni 7 fontlarının aynı boyutta render edilen 93 glyph'inde piksel farkı
var. 7.0.0 çizgileri/glyph sınırları genelde daha iri veya kalın: özellikle bars,
chart-bar/chart-scatter, ok/chevron, check/check-circle, list ve spinner. Anlamlar
korundu; yeni glyph eksik/tofu değil. Bu piksel eşitliği iddiası değildir. İncelenen
ekranlarda kontrol kaybı veya kritik uyumsuzluk görülmedi; geri alma gerekmedi.

Yerel kanıtlar frontend `.setup/step31-3/` ve kök `.local/step31-3-*` altında
ignore edilir. Paket/lock yedekleri ve eski kurulu PrimeIcons kopyası burada özel
geri alma kanıtı olarak tutulur; başka kullanıcı değişikliğini geri alan git reset
veya toplu kaynak temizliği yapılmadı.

### Test süreçlerinin kapanışı

Bu çalışma için başlatılan ayrı profilli Chrome, API ve Vite kapatıldı; kullanıcı
süreçleri sonlandırılmadı. 5108/5173 test portlarında dinleyen süreç kalmadığı doğrulandı.

### Kalan işler

PrimeIcons 8.0.2 özel lisans belirsizliği aktif bağımlılık için kapandı. **126 tema
fontunun tam OFL/Apache/telif bildirimleri**, varsa Roboto NOTICE ve belirsiz demo
fotoğraf/SVG izin zinciri hâlâ açık. Görseller/demo sayfaları silinmedi; yeni ikon
kütüphanesi eklenmedi. Kök MIT lisansı/telif sahibi kararı ayrı kullanıcı onayı bekler.

## ADIM 31.4 — font bildirimlerinin tamamlanması

Font dosyaları değiştirilmeden **126/126 dosya** yedi gruba bağlandı:
Inter 3.012 (4), 3.015 (4), 3.019 (10), Variable 4.000 (32),
Poppins 4.004 (16), Lato 1.104 (12), Roboto 2.137 (48).
İlk altı grup OFL 1.1, Roboto grubu Apache-2.0 kapsamındadır. PrimeIcons'un
beş MIT ikon fontu bu 126 metin fontu sayısına dahil değildir.

### Tam ve değiştirilmemiş metinler

Resmî metinler `docs/licenses/<aile>/<sürüm>/` altına, byte olarak değiştirilmeden
kopyalandı. Her grupta tam OFL.txt veya APACHE-2.0.txt ve name tablosundaki gerçek
telif kayıtlarını kelimesi değişmeden tutan FONT-COPYRIGHT.txt vardır. Toplam
**14 lisans/telif TXT dosyası**, aynı içerikle frontend
`public/third-party-notices/fonts/` altında da bulunur.

Kaynak URL, sürüm kanıtı ve indirme/kopya hash'leri
[licenses/sources.csv](licenses/sources.csv) içinde; her font → lisans → telif →
public URL bağlantısı [font-license-map.csv](font-license-map.csv) içindedir.
Bu yapı özgün DataLens AI kodu için bir lisans oluşturmaz; kök LICENSE yoktur.

- Inter 3.012/3.019/4.000 için metadatadaki resmî git referansları kullanıldı.
  3.015'in kısa git URL'si alınamadığı için resmî v3.15 etiketi kullanıldı.
  Kaynak başlıkları ve font metadata telifleri farklı yıllar içerse de ikisi
  değişmeden korunur; lisans başlığı fonta uyarlamak için yeniden yazılmaz.
- Poppins referans fontu aynı **4.004** sürümü/2020 telifini doğruladı.
- Lato için resmî 2015 Google Fonts commit'indeki referans font **1.104** ve
  yerel fontla aynı telifi doğruladı. O commit'in OFL metni 2010–2014 başlığını,
  font ise 2010–2011 telifini içerir; ikisi de korunmuştur.
- Roboto'nun gerçek 2.137 sürüm artış commit'i bulundu:
  **78764ede86ddcdedb42eb9d63c3b24bd8035bb3e**, 24 Mayıs 2017. Aynı commit'in
  tam Apache metni alındı. 7.184 kayıtlı, kesilmemiş kaynak ağacında NOTICE/NOTICE.*
  dosyası bulunmadı; upstream NOTICE uydurulmadı. [NOTICE inceleme kaydı](licenses/roboto/2.137/NOTICE-REVIEW.md).

Tam kaynak/kanıt ayrımları ve her grubun linkleri [font bildirimleri rehberinde](licenses/README.md).
Resmî kaynak kontrolü farklı formatlı upstream TTF ile webfont binary'sinin aynı
olduğu iddiası değildir; uygulamadaki 126 font doğrudan PrimeReact paket kopyasıyla
eşleşir. Bu aşamada bu dosyalara dönüşüm/yeniden adlandırma uygulanmadı.

### Görsellerin ayrı durumu

149 public demo/layout görseline favicon ve bayrak sprite'ı eklenerek **151 dosya**
sınıflandırıldı: 88 demo/yardımcı başvurulu, 36 statik başvurusuz aday, 2 ortak logo,
2 tanıtım banner'ı, 20 tema önizlemesi, 1 NotFound, 1 favicon, 1 global CSS sprite'ı.
[image-rights-inventory.csv](image-rights-inventory.csv) kullanım ve hash'leri;
[unverified-image-assets.csv](unverified-image-assets.csv) ayrı izin zinciri
tamamlanmamış dosyaları listeler. Sakai MIT kaynak kaydı, tüm fotoğrafçı/model/marka
haklarının ayrıca doğrulandığı anlamına getirilmedi; kesin izinsizlik de ileri sürülmedi.

Altı temel ekran doğrudan demo fotoğrafına ihtiyaç duymaz; ortak layout görselleri
ve 404/tema paneli bağımlılığı devam eder. Hiçbir görsel/demo sayfası silinmedi.
Kaldırma, özgün varlıkla değiştirme ve izin doğrulama seçenekleri
[görsel izin raporunda](IMAGE-LICENSE-REVIEW.md) dosya/bağımlılık temelli açıklanır.

### Yayın öncesi durum

Font tam lisans/telif eksikliği bu kapsamda kapatıldı; görsel hakları ve özgün
proje lisansı/telif sahibi kararı açık kaldı. Ek bildirimler Git ignore dışında
paylaşım adayıdır; gerçek staging/commit/push yapılmadı. Paket, font, görsel ve
uygulama kodu değişmedi; SQL Server/migration işlemi yoktur. Production build başarılı;
14 dağıtım bildiriminin dist kopyaları hash ile doğrulandı. Önceki 187 frontend /
260 backend test sayısı bu dokümantasyon turunda yeniden çalıştırılmış sonuç değildir.

Son otomatik belge/dosya kontrolü: 126 font eşlemesi, 151 değişmemiş görsel,
531 değişmemiş mevcut korunan dosya ve 115 yerel Markdown bağlantısı doğrulandı.
Repo/public bildirimleri ignore edilmiyor; staging boş ve kök LICENSE oluşturulmadı.

## ADIM 35 / BR02 — özgün proje marka varlıkları (27 Kasım 2026)

Dört yeni DataLens AI marka dosyası, harici görsel/ikon/font kullanmadan geometrik
SVG olarak yazıldı; favicon ICO aynı özgün geometriden yerel araçlarla üretildi.
Bunlar Sakai veya PrimeIcons kaynağından kopya değildir. [Kaynak ve kullanım
kaydı](DATALENS-BRAND-ASSETS.md) ölçüleri, paleti, SHA-256 değerlerini ve ICO
üretimini açıklar; [varlık envanterine](asset-inventory.csv) dört satır eklendi.
Yeni kök LICENSE veya otomatik MIT lisans kararı oluşturulmadı. Önceki tüm üçüncü
taraf telif/lisans bildirimleri, eski Sakai logoları ve favicon aynen korunur.
Bu kayıt diğer mevcut demo görsellerinin izin belirsizliğini kapatmaz.
