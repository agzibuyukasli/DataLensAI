# Tema fontlarının lisans ve telif bildirimleri

ADIM 31.4 — 22 Kasım 2026. Bu dizin yalnızca üçüncü taraf font bildirimleridir;
DataLens AI'nin özgün koduna lisans vermez. Kök proje LICENSE'ı oluşturulmadı.

## Kapsam ve dosya eşlemesi

Paylaşım adayı **126 font dosyasının tamamı** aşağıdaki yedi sürüm grubuna eşlendi.
WOFF/WOFF2 name tablolarındaki aile, sürüm ve telif kayıtları ile dosya SHA-256
değerleri esas alındı. [Her fontun bağlı olduğu lisans/telif dosyası](../font-license-map.csv)
126 satırlık kesin eşlemedir; [ham metadata envanteri](../font-inventory.csv) korunur.
Git dışında kalan PrimeIcons'un 5 ikon fontu bu 126 metin fontuna dahil değildir;
onların MIT bildirimi ayrıca korunur.

| Aile / sürüm | Dosya | Tam lisans | Fontta gömülü telif |
|---|---:|---|---|
| Inter 3.012 / git 06b166889 | 4 | [OFL 1.1](inter/3.012/OFL.txt) | [FONT-COPYRIGHT.txt](inter/3.012/FONT-COPYRIGHT.txt) |
| Inter 3.015 / git 7f5c04026 | 4 | [OFL 1.1](inter/3.015/OFL.txt) | [FONT-COPYRIGHT.txt](inter/3.015/FONT-COPYRIGHT.txt) |
| Inter 3.019 / git 0a5106e0b | 10 | [OFL 1.1](inter/3.019/OFL.txt) | [FONT-COPYRIGHT.txt](inter/3.019/FONT-COPYRIGHT.txt) |
| Inter Variable 4.000 / git a52131595 | 32 | [OFL 1.1](inter/4.000/OFL.txt) | [FONT-COPYRIGHT.txt](inter/4.000/FONT-COPYRIGHT.txt) |
| Poppins 4.004 | 16 | [OFL 1.1](poppins/4.004/OFL.txt) | [FONT-COPYRIGHT.txt](poppins/4.004/FONT-COPYRIGHT.txt) |
| Lato 1.104 | 12 | [OFL 1.1](lato/1.104/OFL.txt) | [FONT-COPYRIGHT.txt](lato/1.104/FONT-COPYRIGHT.txt) |
| Roboto 2.137 / 2017 | 48 | [Apache-2.0](roboto/2.137/APACHE-2.0.txt) | [FONT-COPYRIGHT.txt](roboto/2.137/FONT-COPYRIGHT.txt) |

## Kaynak doğrulaması

[sources.csv](sources.csv) her lisansın resmî indirme URL'sini, sürüm kanıtını,
SHA-256 değerini, repo/public kopya yollarını ve telif dosyasının hash'ini kaydeder.
İndirilen tam lisans metinleri **byte düzeyinde aynen kopyalandı**; kısaltılmadı,
çevrilmedi ve telif başlıkları değiştirilmedi.

- Inter 3.012, 3.019 ve 4.000 için font metadatasındaki git referanslarının resmî
  lisans dosyaları kullanıldı. 3.015'in kısa git URL'si alınamadı; aynı sürümün
  resmî `v3.15` etiketi kullanıldı. v3.15 başlığındaki Reserved Font Name kaydı korundu.
- Inter font metadata'sındaki telif yılı ile kaynak lisans başlığındaki yıl her
  zaman aynı değildir. Örneğin 3.012 fontunda 2020, kaynak lisans başlığında
  2016–2019 yer alır. İkisi de kendi dosyasında aynen korundu; biri diğerine dönüştürülmedi.
- Poppins'in resmî Google Fonts OFL başlığı ile yerel font telifi aynıdır.
  Aynı kaynaktan inceleme için alınan Poppins-Regular.ttf **4.004** sürümünü ve
  2020 Poppins Project Authors telifini doğruladı. `main` kaynağı incelenen tarih
  ve indirilen metnin hash'iyle kaydedildi; sürüme sabitlenmiş tag olduğu iddia edilmedi.
- Lato için Google Fonts'un **90abd17b4f97671435798b6147b698aa9087612f** tarihsel
  kaynağındaki OFL kullanıldı. Aynı commit'in referans fontu **1.104** ve yerel
  fontla aynı 2010–2011 / Reserved Font Name Lato metadatasını içerir. Lisans
  dosyasındaki daha geniş 2010–2014 telif başlığı da değiştirilmedi.
- Roboto için sürümü **2.136 → 2.137** yapan resmî **78764ede86ddcdedb42eb9d63c3b24bd8035bb3e**
  commit'inin Apache metni kullanıldı; daha yeni OFL Roboto ailesiyle karıştırılmadı.
  [NOTICE inceleme kaydı](roboto/2.137/NOTICE-REVIEW.md) ek bildirim durumunu açıklar.

`FONT-COPYRIGHT.txt` dosyaları her grubun name ID 0 metinlerinin kelimeleri
değiştirilmeden çıkarılmış halidir; upstream'den indirilmiş bağımsız bir NOTICE
dosyası oldukları iddia edilmez. Lisans başlığı ile font telifinin ikisi de dağıtılır.

Dosyaların uygulamaya gelişindeki doğrudan kaynak **primereact@10.9.9/resources/themes**
dizinidir; 126/126 dosya bu paket kopyasıyla SHA-256 eşleşir. Resmî TTF referansı
ve kaynak sürüm kontrolü, farklı biçimdeki WOFF altkümesinin upstream TTF ile
byte olarak aynı olduğu iddiası değildir. Fontlar bu aşamada değiştirilmedi.

## Statik dağıtım

Bu dizindeki **14 tam lisans/telif TXT dosyasının** aynı içerikli kopyaları:

```text
DataLensAI.Web/public/third-party-notices/fonts/<aile>/<sürüm>/
```

altında bulunur. Vite bunları değiştirmeden `dist/third-party-notices/fonts/`
altına kopyalar. Eşleme CSV'si her font için public lisans/telif URL'sini de içerir.
Bu sayede yalnızca GitHub'daki docs klasörüne bağlı kalınmaz. Bildirimleri dağıtım
çıktısından ayıklamayın; fontların lisansı özgün uygulama kodunun lisansından ayrıdır.

## Durum ve sınırlar

Font lisans/telif eşlemesi **126/126** için tamamlandı. Kaynak/telif sürüm ayrımları
yukarıda açık tutuldu; font binary'leri ve mevcut adları değiştirilmedi. Genel
OFL/Apache şartları yanında var olan telifler/RFN kayıtları korunmalıdır.
Fotoğraf, marka veya demo SVG izinleri bu font bildirimleriyle çözülmüş sayılmaz.
[Görsel hakları raporu](../IMAGE-LICENSE-REVIEW.md) ayrı açık maddeleri listeler.
