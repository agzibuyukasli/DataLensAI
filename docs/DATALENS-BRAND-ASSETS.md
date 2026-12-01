# DataLens AI — özgün marka varlıkları (BR02)

27 Kasım 2026. Kullanıcının onayladığı tasarım brief'i temelinde, harici görsel,
ikon, font veya logo kopyalamadan oluşturulmuş proje varlıklarıdır. Köken kaydı
özgün üretimi anlatır; marka tescili/benzersizlik garantisi veya yeni bir lisans
metni değildir. Kök proje lisansı kararı bu turda verilmedi.

## Tasarım ve kullanım

Şeffaf 32×32 viewBox üzerinde x=3,y=3,w=26,h=26,rx=6 veri penceresi; y=12 ve
y=20 konumlarında uzunlukları farklı iki veri çizgisi, alt çizginin ucunda x=23,
y=20,r=2.7 turkuaz anomali noktası. Sembol marka metni içermez.

Açık tema: çerçeve #0F172A, çizgiler #0369A1 ve #6366F1, nokta #0D9488.
Koyu tema: çerçeve/üst çizgi #38BDF8, alt çizgi #818CF8, nokta #2DD4BF.
SVG light/dark adları arka plan temasını ifade eder. AppTopbar mevcut colorScheme
dalından doğru varyantı seçer. Img 35×35; mevcut CSS/layout aynıdır. Yanındaki
DataLens AI metni erişilebilir adı sağlar, img alt="" ve aria-hidden="true"
olduğu için çift marka anonsu yapılmaz. Footer/login/landing/hata logoları bu
gruba dahil edilmedi.

## Favicon

16×16 viewBox'a optik sadeleştirme; çizgi kalınlığı 1.5, vurgu noktası 1.6
birim. SVG prefers-color-scheme:dark ile aynı açık/koyu paleti seçer; favicon
teması uygulamanın tema seçicisinden bağımsız olarak tarayıcı/işletim sistemi
renk tercihine bağlıdır. ICO açık tema paletinde sabit fallback'tir.

Gerçek ICO: ICONDIR type=1, üç ICONDIRENTRY (16/32/48), her biri 32-bit BGRA
BITMAPINFOHEADER/DIB + AND maskesi içerir. Aynı özgün favicon geometrisi her
pikselde 4×4 alt örneklemeyle yerel Node.js Buffer işlemleriyle rasterleştirildi;
DIB satırları bottom-up, alfa ve maskeler şeffaflığı taşır. PNG adı değiştirilmedi.
Yeni npm/Python paketi, harici raster veya font kullanılmadı. index.html
hem ICO fallback hem SVG favicon referansı içerir.

## İçerik ve lisans sınırı

SVG'lerde script, harici href/URL, gömülü raster/base64 veya font yok. Standart
xmlns SVG namespace'i bir ağ kaynağı talebi değildir. Kaynak geometrisi bu dosyalarda
açıkça okunabilir. Önceki font/PrimeIcons/Sakai bildirimleri korunur. Yeni üretim
üçüncü taraf MIT bildirimi altında kopyalanmış gibi sunulmaz; açık proje lisansı
kararı kullanıcıya aittir.

| Dosya | Bayt | SHA-256 |
|---|---:|---|
| `DataLensAI.Web/public/branding/datalens-logo-light.svg` | 450 | `358c9f8878ce999b93261fffb98ab0b33c5493724f1ff4bb8f8c80fb65b3def6` |
| `DataLensAI.Web/public/branding/datalens-logo-dark.svg` | 450 | `13db2cf768d8f4e07bd67cbb9128b53b5b6d038435fefc02ef4abf12a7923b25` |
| `DataLensAI.Web/public/branding/datalens-favicon.svg` | 646 | `a28768d470d9556b6d73c02abbc8dcbefb5f640932e9c6e5c8a43b7a4d8f2ac8` |
| `DataLensAI.Web/public/branding/datalens-favicon.ico` | 15086 | `d97e4ee8d9dd9c11b8dba16a3b89a98242969f6f73c03ce4ced2c826039c56ef` |

Eski public/layout/images/logo-dark.svg, logo-white.svg ve public/favicon.ico
silinmedi: footer/login/landing veya doğrudan URL tüketicileri olabilir. Header
geçişi bu eski dosyaların Git/build dağıtımını kendiliğinden durdurmaz.

Geri alma manifesti ignore edilen .local/step35-br02/manifest.json altında; mevcut
dört dosyanın byte yedeği ve yeni beş dosyanın beklenen hash'lerini içerir.

## BR04 kullanım genişlemesi (27 Kasım 2026)

Aynı özgün SVG ikilisi footer, login, landing üst/alt alanları ve üç hata
sayfasında mevcut LayoutContext.colorScheme ile seçiliyor. Yeni görsel üretilmedi
ve marka dosyalarının byte/hash'leri değişmedi. Yanında DataLens AI metni olan
footer/landing görselleri dekoratif, tek başına logo olan login/hata görselleri
alt="DataLens AI" kullanır. Hata illüstrasyonları ve eski logo dosyaları korunur.
