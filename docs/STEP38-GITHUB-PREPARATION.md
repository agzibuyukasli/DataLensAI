# ADIM 38.1 — GitHub yayını için son hazırlık

**1 Aralık 2026. Teknik yayın durumu: READY; ilk commit için kullanıcı onayı bekleniyor.**

Bu aşama dokümantasyon, özgün kod lisansı ve salt okunur Git denetimidir.
Uygulama kodu/paketler değiştirilmedi, SQL'e bağlanılmadı; migration veya
GitHub/depo yayını yapılmadı. Test/build sonuçları son teknik aşamanın
doğrulanmış kayıtlarıdır; bugün yeniden çalıştırılmış sayılmaz.

## 1. Proje lisansı durumu

Kullanıcı yıl ve telif sahibini **2026 — Aslı ağzıbüyük** olarak açıkça doğruladı
ve özgün kod için MIT iznini onayladı. Bilgi Git kullanıcı adından, klasör
adından veya e-posta ayarından çıkarılmadı. Doğrulamadan önce LICENSE oluşturulmadı.

Kök [LICENSE](../LICENSE) standart MIT metnidir; telif satırı:

`Copyright (c) 2026 Aslı ağzıbüyük`

Standart izin, koşul ve disclaimer metinleri değiştirilmedi. Kaynaklar:
[Open Source Initiative MIT metni](https://opensource.org/license/mit) ve
[GitHub Choose a License MIT şablonu](https://raw.githubusercontent.com/github/choosealicense.com/gh-pages/_licenses/mit.txt).
İzin paragrafından sonraki tüm metnin, kurulu Babel runtime'ın standart MIT
metniyle yalnız whitespace normalize edilerek eşit olduğu da doğrulandı;
Babel'ın telif satırı kopyalanmadı. LICENSE UTF-8'dir; kullanıcı yazımı korunur.

**Bu lisans yalnız DataLens AI'nin özgün kodları içindir; üçüncü taraf kod,
font, ikon ve görsellerin mevcut lisanslarını değiştirmez.** Üçüncü taraf
hak sahiplerinin tam metin/telif bildirimleri aynen korunur. Kendi proje
LICENSE'ı üçüncü taraf bildirimlerinin yerine geçmez.

## 2. README değişiklikleri

[Kök README](../README.md) ve çelişen eski lisans ifadelerini gideren
[frontend rehberi](../DataLensAI.Web/README.md) yalnız gerekli kapsamda güncellendi:

- Sektör bağımsız CSV analizi amacı, metadata-only upload ve dört analiz
  özelliği korunup netleştirildi. MAD istatistiksel, Randomized PCA gerçek
  ML.NET ve keşifsel yöntem olarak ayrılıyor.
- Güncel referans: **267/267 backend + 187/187 frontend = 454/454** otomatik
  test. İki build, gerçek E2E ve son health düzeltmesi doğru raporlara bağlandı.
  Referans tarih **29 Kasım 2026**; bu belge aşamasında yeni test koşusu yapılmadı.
- Teknoloji sürümleri csproj/package.json/tool manifest ile karşılaştırıldı;
  .NET 10, Node 24, React/Vite/PrimeReact ve mevcut endpoint'lerle uyumlu.
- Göreli kurulum komutları, SQL yer tutucuları ve mevcut InitialCreate
  talimatları korundu. Herhangi bir EF DB komutundan **önce** hedefin
  doğrulanması daha açık yazıldı. Hiçbir kurulum/migration komutu çalıştırılmadı.
- Gerçek E2E ile eski mock içeren browser betikleri ayrıldı; pozitif upload'ın
  kalıcı metadata yazdığı ve ayrı hedef/onay gerektirdiği açıklaması korundu.
- Database health'in aktif EF bağlantısının adını gösterdiği, Development
  dışındaki 404 davranışı ve veri saklama/gizlilik sınırlamaları güncel.
- Geçmişte kaldırılan yedi demo rota ile kalan demolar ayrıldı; özgün logo ve
  kapanmış somut fotoğraf/lisans konuları güncel envanter/raporlara bağlandı.
- MIT proje lisansı ile üçüncü taraf lisanslarının bağımsızlığı açıklandı.
  Eski lisans bekleniyor ifadeleri güncel durum olarak bırakılmadı.
- Ekran görüntüsü yer tutucuları ve gelecek CI/deployment işleri tamamlanmış
  özellik gibi gösterilmedi. GitHub Actions, canlı demo veya coverage rozeti eklenmedi.

İki README'de yerel kullanıcıya özgü mutlak dosya yolu **bulunmadı**;
dolayısıyla böyle bir yol uydurulup değiştirilmedi. Tüm repo dosya bağlantıları
görelidir. localhost URL'leri kişisel dosya yolu değil, belgelenen geliştirme
adresleridir. Markdown bağlantıları, komut yolları ve code fence dengesi kontrol edildi.

İşlem öncesi iki mevcut README'nin ayrı byte yedeği alınarak SHA-256 doğrulandı:

| Yedeklenen dosya | Başlangıç SHA-256 |
|---|---|
| `README.md` | `91f81b7b3799021553279c858f89326ceb0ec3e7ee1f947cae9f889fa29889a6` |
| `DataLensAI.Web/README.md` | `561a6051448da3b495a7562f9524865fe13abb3bbefee1d0c083f2226ba772cf` |

Yedekler `.local/step38/backup/` ve manifest `.local/step38/manifest.json`
altında, Git dışındadır. İki yeni dosya LICENSE ve bu rapordur; başka mevcut
dosya değişmedi veya silinmedi. **588 mevcut kaynak + 2 yerel config** hash'i
korunur. Backend/frontend kaynak kodu, testler, paketler ve üçüncü taraf
bildirimleri değiştirilmedi; geri alma gerekmedi.

## 3. Git yayın adayları

Başlangıç **590** adaya LICENSE ve bu rapor eklendi: **592 güncel aday**,
**0 tracked / 0 staged**. Mevcut README değişiklikleri sayıyı artırmaz.
Sayım git ls-files --others --exclude-standard + tracked dosyaların birleşimiyle
yapıldı; git add veya dry-run add kullanılmadı.

| Kapsam | Aday dosya |
|---|---:|
| `.config` | 1 |
| `root files` | 4 |
| `DataLensAI.Api.Tests` | 10 |
| `DataLensAI.Api` | 36 |
| `DataLensAI.Web` | 476 |
| `Dataset` | 4 |
| `docs` | 61 |

Paylaşılacaklar: uygulama/test kaynakları, mevcut migration'lar, güvenli örnek
ayarlar, README/LICENSE, font/ikon/görsel kaynakları ve bildirimleri, denetim
belgeleri ve **dört onaylı sentetik Dataset CSV'si**. Aday olması dosyaların
staging'e alındığı anlamına gelmez. Yerel tam liste `.local/step38/publish-candidates.txt`
altındadır; bu liste de Git dışında tutulur.

**19/19** temsilî ve gerçek yol kontrolü geçti:
.local ve yedekler; Chrome profilleri; test ekran görüntüleri/TRX/HTTP logları;
geçici sentetik CSV'ler; gerçek kullanıcı CSV adayları; yerel appsettings/.env;
SQL .mdf/.ldf/.bak; node_modules, bin, obj, dist, tampon/log/cache dosyaları
Git dışında. Gerçek aday listesinde bunlar yok. Yalnız güvenli .env.example ve
appsettings.Development.example.json istisnaları paylaşılabilir; LICENSE ignore edilmez.
.gitignore kuralları yeterli bulundu ve değiştirilmedi.

## 4. Gizli bilgi ve kişisel yol taraması

Yayın adaylarının tamamında credential biçimleri, gizli atamalar, gerçek SQL
host değerleri ve yasak dosya yolları tarandı: **gizli bilgi bulgusu 0,
uygunsuz aday yolu 0**. İki README ve bütün adaylarda yerel kullanıcıya ait
özel mutlak yol/makine adı bulgusu **0**. Hassas değerler rapora kopyalanmadı.

Bağlamı doğrulanan, gizli bilgi olmayan kayıtlar:

- Demo mail JSON'undaki 26 adres alanı reserved örnek domain'lerdir.
- Bir API istemci testi kasıtlı geçersiz, reserved örnek URL kullanır;
  eski portföy raporu aynı anonimleştirmeyi anlatır.
- Font/runtime lisanslarındaki upstream yazar/iletişim bilgileri gerekli
  üçüncü taraf atıflarıdır; kaldırılmadı.
- Yeni LICENSE'ın telif sahibi kullanıcı tarafından **yayın amacıyla açıkça
  verilen** addır; Git kimliğinden alınmış özel bilgi değildir.
- Database health testindeki PRIVATE_ işaretleri kasıtlı sahtedir;
  gerçek kullanıcı/parola/sunucu bilgisi değildir.

Tarama pattern ve bağlam incelemesidir; bütün olası sırların yokluğu için
mutlak garanti iddiası değildir. Yerel gerçek bağlantı dosyaları Git dışında
kalır; SQL'e/API'ye bağlantı kurularak içerikleri doğrulanmadı.

## 5. Üçüncü taraf lisans bildirimlerinin durumu

Sakai, PrimeReact, PrimeFlex, PrimeIcons 7.0.0 MIT ve diğer runtime MIT/BSD
metinleri korundu. 126 fontun OFL/Apache/telif dosyaları korundu.
[Tam bildirim rehberi](THIRD-PARTY-NOTICES.md),
[font eşlemesi](licenses/README.md) ve
[runtime eşlemesi](STEP36-1-LICENSE-MAP.csv) geçerlidir.

Mevcut kaynak/public/dist karşılaştırmasında **25 tam lisans kaydı ve 126 font**
hash eşlemesi yeniden doğrulandı. Bugün production build yapılmadı; son mevcut
çıktı kontrol edildi. Kök MIT lisansı bu metinleri yeniden lisanslamaz.
Görsel/demo dosyası silinmedi; önceki kontrollü temizlikler korunur.

## 6. Git branch ve kullanıcı yapılandırması

- Mevcut branch: **`master`**. Henüz ilk commit/HEAD commit'i yok.
- Önerilen ilk yayın branch'i: **`main`**. Rename yapılmadı.
- Commit kullanıcı adı ayarı: **mevcut**.
- Commit e-posta ayarı: **mevcut**. Adresin değeri raporda veya log çıktısında
  açıklanmadı. Telif sahibi bu ayarlardan çıkarılmadı.
- Git kullanıcı yapılandırması değiştirilmedi; 0 staged durum korunuyor.

## 7. Önerilen GitHub depo bilgileri

Yalnız öneridir; GitHub deposu oluşturulmadı ve metadata uygulanmadı.

**Depo adı:** `DataLensAI`

**İngilizce açıklama:**

AI-powered data quality analysis, statistical profiling and anomaly detection platform built with ASP.NET Core, React, ML.NET and SQL Server.

**Topics:**

`csharp, aspnetcore, react, mlnet, sql-server, machine-learning, anomaly-detection, data-quality, data-analysis, primereact, full-stack`

## 8. İlk commit planı — yalnız öneri, çalıştırılmadı

Kullanıcı ayrı onay verdikten sonra proje kökünde **her adım ayrı değerlendirilerek**:

~~~powershell
git status --short
git branch -m main
git add --all
git diff --cached --check
git diff --cached --stat
git diff --cached --name-only
~~~

Branch değişikliği ve staging ayrı onay kapsamındadır. İlk satırda beklenmeyen
değişiklik görülürse; rename, staged gizlilik veya diff kontrolünde sorun varsa
sonraki komuta otomatik geçilmemeli. Aday listesi ve tam değişiklikler yerel
olarak incelendikten sonra, onaylı commit mesajı:

~~~powershell
git commit -m "Initial release of DataLens AI"
~~~

**Yukarıdaki mutation komutlarının hiçbiri bu aşamada çalıştırılmadı.**
GitHub repository creation, remote ve push ilk commit planına dahil edilmedi.
Bunlar için ayrıca kullanıcı onayı beklenir. Branch zorla başka bir mevcut
branch üzerine yazılmasını öneren -M kullanılmadı.

## 9. Kalan yayın engelleri ve sonuç

**Bilinen somut teknik/kaynak yayın engeli bulunmadı.** MIT telif sahibi/yılı
belirsizliği kullanıcı onayıyla kapandı; LICENSE hazır. README ve dokümantasyon
güncel. 454/454 test ve gerçek E2E/build kanıtları önceki teknik aşamalardan
doğru biçimde aktarılıyor; mevcut olmayan CI/deployment/live demo/coverage
iddiası yok. .local ve özel ayarlar yayın adayına girmiyor.

Kalan zorunlu süreç adımı: **ilk commit ve önerilen main branch/staging için
kullanıcı onayı**. GitHub paylaşımı ayrıca onay bekler; teknik READY bunları
otomatik yetkilendirmez. İsteğe bağlı işler portföy ekran görüntülerini seçmek,
gelecekte CI ve deployment hazırlamak; yeni demo temizliği başlatılmadı.

Bu aşamada Git add/commit/branch rename/remote/push veya GitHub oluşturma yok;
SQL bağlantısı, test DB silme, migration, paket değişikliği, uygulama kodu
düzeltmesi veya yeni özellik yok. Sonraki işlem için kullanıcı onayı beklenir.
