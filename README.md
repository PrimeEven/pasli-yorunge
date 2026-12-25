# Paslı Yörünge

Kirlenmiş Dünya'nın yörüngesinde, hurdadan bir gemiyle başladığın uzay oyunu. Ticaret yap, korsanlarla it dalaşına gir, on dört yeni gemiyi satın al. Filonu kur, gemilerini yağmaya, nöbete ya da ticarete yolla. Generallerin görevlerini yapıp bir fraksiyona katıl ya da kendininkini kur, gezegen ele geçir. Kaçakçı gezegeni Zifir'e, korsan gezegeni Skarn'a ve pasifistlerin gezegeni Vaelis'e uğra. Saldırgan Gorzan ırkına dikkat et. Korsan elebaşılarını avla, kaçak mal taşı, kara borsadan yasaklı silah al.

![Paslı Yörünge](kapak.jpg)

**[Oyunu aç](https://primeeven.github.io/pasli-yorunge/)**

Oyun seni hedeflerle yönlendirir. Hikâyede arkadaşın Kaeli'yi kurtarır, Dünya'nın havasını temizleyecek filtreyi korursun. Verdiğin kararlar son savaşı ve sonu değiştirir. Kaydın tarayıcında durur, duraklatma ekranından dosya olarak indirebilirsin.

İstersen `index.html` dosyasını indirip tarayıcıda da açabilirsin.

## Tuşlar

| Tuş | Ne yapar |
| --- | --- |
| Fare | Yön ve nişan |
| Sol tık, Boşluk | Ateş |
| W A S D | Uçuş |
| Sağ tık, R | Özel silah |
| X, orta tık | Hedefe kilitlen, basılı tutunca hedefe dön |
| Tekerlek, + ve - | Yakınlaş, uzaklaş |
| F | Özel yetenek |
| G | İstasyonu kuşat |
| Shift | Hızlan, kilitliyken hedefe git |
| V, iki kez A ya da D | Sıyrıl |
| Q | Hızlı seyir |
| E | Yanaş, generalle konuş |
| M | Harita |
| P | Diplomasi |
| L | Filo |
| C | Cezayı öde |
| T | Teslim ol |

Telefonda ekrandaki düğmelerle oynanır. Hızlan düğmesine kısa dokununca gemi yana kaçar. İki parmakla yakınlaşıp uzaklaşırsın.

## Yazıları değiştirmek

Oyuncunun gördüğü yazılar `metin/tr` klasöründe durur. Kod bilmeden okuyup düzeltebilirsin.

| Dosya | İçinde ne var |
| --- | --- |
| `oyku.json` | Hikâyenin konuşmaları, seçimleri, hedefleri ve sonu, bölüm bölüm |
| `giris.json` | Açılış hikâyesi |
| `gorev.json` | İlk uçuştan sona kadar oyuncuya verilen hedefler |
| `veri.json` | Gemi, silah, mal, liman ve gezegen adları, açıklamaları |
| `dunya.json`, `borsa.json` | Kıtlık, bolluk ve haberler |
| `diplomasi.json`, `bizim.json` | Fraksiyonlar, generaller, oyuncunun kendi fraksiyonu |
| `filo.json`, `buyuk.json` | Filo emirleri, ticaret seferleri, haritada dolaşan büyük gemiler |
| `arayuz.json` | Liman sekmeleri, harita listesi, uçuş göstergesi |
| `sayfa.json` | Menü, duraklatma ekranı ve sabit düğmeler |
| `oyun.json`, `dovus.json`, `genis.json`, `yeni.json`, `sektor.json`, `harita.json` | Uçarken çıkan bildirimler, harita adları |

Her satırda solda anahtar, sağda oyunda görünen yazı var. Yalnızca sağdakini değiştir. `oyku.json` içinde anahtar konuşanın adıyla başlar, `secim_` oyuncunun cevabıdır. `{ad}` ve `{tutar}` gibi yerleri oyun doldurur. Cümlede yerleri değişebilir ama silinmez. Yazının başındaki ya da sonundaki boşluk da kalsın.

Yeni bir dil için `metin/tr` klasörünü `metin/en` gibi bir adla kopyalayıp yazıları çevir. Çevrilmeyen yazı Türkçe görünür. Oyuncu dili ana menüden ya da duraklatma ekranından seçer. Seçim yapılmadıysa Türkçe tarayıcıda Türkçe, diğerlerinde İngilizce açılır. Denemek için adresin sonuna `?lang=en` ekleyebilirsin. Generallerin adları kayıtlarda kullanıldığı için `src/diplomasi.js` içinde kaldı. Sayfanın başlığı ve arama motoru açıklaması `src/sayfa.html` içinde.

Bir anahtar eksikse ya da `{ad}` gibi bir yer bozulduysa `node birlestir.js` hangisi olduğunu yazıp durur.

## Kodu değiştirmek

Kaynak dosyalar `src` klasöründe. Fiyatlar, gemiler ve silahlar `src/veri.js` içinde. Kıtlık, bolluk ve haberler `src/dunya.js` içinde. Fraksiyonların ilişkileri, savaşlar, generaller ve görevleri `src/diplomasi.js` içinde. Haritada dolaşan korvet ve kruvazörlerin rotaları `src/buyuk.js` içinde. Hikâyenin bölümleri ve seçimlerin sonuçları `src/oyku.js` içinde. Filo emirleri ve ticaret seferleri `src/filo.js`, oyuncunun kendi fraksiyonu `src/bizim.js` içinde. Değişiklikten sonra `index.html` dosyasını yeniden oluştur.

```bash
node birlestir.js
```

Menü, dosyanın tamamı inmeden açılır. Menüde görünen modeller `birlestir.js` içindeki `MENU` listesinde durur. Menüye yeni bir model koyarsan bu listeye ekle.

Gemi ve istasyon modelleri Blender ile üretiliyor. Paslı Teneke `blender/hurda.py` dosyasında. Diğerleri `src/modeller.js` içindeki tariflerden `blender/filo.py` ile çıkıyor. Bu komut için [Poly Haven](https://polyhaven.com) sitesinden `rusty_metal_02` ve `metal_plate_02` dokularını 1k jpg olarak `doku` klasörüne indir. İndiremezsen `python blender/doku.py doku` yerlerine geçen iki doku üretir, büyük gemiler ve Sael bunlarla yapıldı.

```bash
pip install bpy pillow
```

```bash
python blender/hurda.py
```

```bash
node blender/parcalar.js parca.json
```

```bash
DOKU=doku python blender/filo.py parca.json serce katir
```

Hikâyedeki karakterlerin portreleri de Blender'dan geliyor. Yüzler ve gövdeler MakeHuman'ın ücretsiz insan modelinden (CC0) türüyor. [MPFB](https://extensions.blender.org/add-ons/mpfb/) eklentisinin zip dosyasını indirip `insan` klasörüne aç. Karakterlerin yaşı, yüz hatları ve kıyafetleri `blender/portre2.py` içinde.

`blender/cizim.py` çekilen resmi mürekkepli çizime çevirir. `+` gözü kapalı halini çizer.

```bash
pip install scikit-image scipy OpenEXR
python blender/portre2.py portre 480 64 nazli nazli+ selin selin+ arikan arikan+ riza riza+ vale vale+
python blender/portre_paket.py portre
```

Dask, Sael, Bilge Oune ve Baron Ozrik `blender/portre3.py` ile çizilir, `src/portre-yeni.js` dosyasına konur.

```bash
python blender/portre3.py portre 480 64 dask dask+ sael sael+ oune oune+ ozrik ozrik+
python blender/portre_paket.py portre yeni
```

Açılış hikâyesinin sekiz sahnesi `blender/giris.py` ile kurulup resme çevriliyor. Her sahnenin bir de derinlik resmi çıkar. `src/giris.js` bu ikisinden hareketli sahneyi yapar, kamera yolları da oradadır. Hepsini çizmek ekran kartı olmayan bir bilgisayarda yarım saat kadar sürer. Tek sahneyi yenilemek için komutun sonuna adını ekle.

```bash
node araclar/gemi_aktar.js gemiler hurda asker birlik konsor yat mekik yolcu kalyon dretnot ist_asker p_levha p_kiris p_tank p_nozul p_modul p_gunes p_varil p_sandik
```

```bash
python blender/giris.py giris 1920 40 gemiler
```

```bash
python blender/giris_paket.py giris
```

Asteroit, hurda, sandık ve füze modelleri `blender/parca.py`, ekip adaylarının yüzleri `blender/yuz.py` ile çıkıyor.

```bash
DOKU=doku python blender/parca.py kaya1 levha sandik fuze
```

```bash
python blender/yuz.py yuz 300 16 y0 y1 y2 y3 y4 y5 y6 y7 y8 y9
```

```bash
python blender/yuz.py paket yuz
```

Sesler `Arşiv.zip` içindeki Kenney paketlerinden geliyor. Zip'i `ses/ham` klasörüne açıp şu komutu çalıştırınca `src/sesler.js` yenilenir. `ffmpeg` gerekir.

```bash
python3 ses/hazirla.py ses/ham
```

3D çizim için [three.js](https://threejs.org) (MIT), kıtalar için [Natural Earth](https://www.naturalearthdata.com) verisi, metal yüzeyler için [Poly Haven](https://polyhaven.com) dokuları (CC0), sesler için [Kenney](https://kenney.nl) kayıtları (CC0) kullanıldı.

## Gerçek bilgisayarda denemek

`araclar/oyna.mjs`, yayındaki oyunu ayrı bir Chrome profilinde açar, fare ve klavyeyle oynar, ekran görüntüsü alır, kare hızını yazar. Node 22 ya da üstü gerekir. Görüntüleri betiğin yanına kaydeder.

```bash
node araclar/oyna.mjs "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" 240 1600 1000
```

`--yerel` eklersen yayındaki oyun yerine klasördeki `index.html` açılır.

```bash
node araclar/oyna.mjs "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" 240 1600 1000 --yerel
```

## Yayından önce denemek

`araclar/dene.mjs`, klasördeki `index.html` dosyasını masaüstü ve telefon boyutunda açar, yeni oyun başlatır ve kısa bir süre uçar. Hata çıkarsa ne olduğunu yazar. Görüntüler `araclar/deneme` klasörüne gider. Önce `node birlestir.js` çalıştır.

```bash
node araclar/dene.mjs "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

GitHub aynı denemeyi her pull request'te ve `main` dalına giden her değişiklikte çalıştırır. `main` dalındaki sürüm ancak denemeyi geçerse yayına çıkar. Yayına yeni bir dosya gerekirse `.github/workflows/dene.yml` içindeki listeye ekle.
