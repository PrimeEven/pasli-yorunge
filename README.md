# Paslı Yörünge

Kirlenmiş Dünya'nın yörüngesinde, hurdadan bir gemiyle başladığın uzay oyunu. Ticaret yap, korsanlarla it dalaşına gir, on farklı gemiyi satın al. Filonu kur, bir fraksiyona katıl, gezegen ele geçir. Korsan patronlarını avla, kaçak mal taşı, kara borsadan yasaklı silah al.

![Paslı Yörünge](kapak.jpg)

**[Oyunu aç](https://primeeven.github.io/pasli-yorunge/)**

Oyun seni hedeflerle yönlendirir, son hedef Dünya'yı geri almak. Kaydın tarayıcında durur, duraklatma ekranından dosya olarak indirebilirsin.

İstersen `index.html` dosyasını indirip tarayıcıda da açabilirsin.

## Tuşlar

| Tuş | Ne yapar |
| --- | --- |
| Fare | Yön ve nişan |
| Sol tık, Boşluk | Ateş |
| W A S D | Uçuş |
| Sağ tık, R | Özel silah |
| X, orta tık | Gemiye kilitlen |
| F | Gemi yeteneği |
| G | İstasyonu kuşat |
| Shift | Hızlan, kilitliyken hedefe git |
| V, iki kez A ya da D | Yana sıyrıl |
| Q | Hızlı yol |
| E | Yanaş |
| M | Harita |
| C | Cezayı öde |
| T | Teslim ol |

Telefonda ekrandaki düğmelerle oynanır. Hızlan düğmesine kısa dokununca gemi yana sıyrılır.

## Kodu değiştirmek

Kaynak dosyalar `src` klasöründe. Fiyatlar, gemiler ve silahlar `src/veri.js` içinde. Değişiklikten sonra `index.html` dosyasını yeniden oluştur.

```bash
node birlestir.js
```

Gemi ve istasyon modelleri Blender ile üretiliyor. Paslı Teneke `blender/hurda.py` dosyasında. Diğerleri `src/modeller.js` içindeki tariflerden `blender/filo.py` ile çıkıyor. Bu komut için [Poly Haven](https://polyhaven.com) sitesinden `rusty_metal_02` ve `metal_plate_02` dokularını 1k jpg olarak `doku` klasörüne indir.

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

Hikâyedeki karakterlerin portreleri de Blender'dan geliyor. `+` gözü kapalı halini çizer.

```bash
pip install scikit-image scipy
python blender/portre2.py portre 480 64 nazli nazli+ selin selin+ arikan arikan+ riza riza+ vale vale+
python blender/portre_paket.py portre
```

Sesler `Arşiv.zip` içindeki Kenney paketlerinden geliyor. Zip'i `ses/ham` klasörüne açıp şu komutu çalıştırınca `src/sesler.js` yenilenir. `ffmpeg` gerekir.

```bash
python3 ses/hazirla.py ses/ham
```

3D çizim için [three.js](https://threejs.org) (MIT), kıtalar için [Natural Earth](https://www.naturalearthdata.com) verisi, metal yüzeyler için [Poly Haven](https://polyhaven.com) dokuları (CC0), sesler için [Kenney](https://kenney.nl) kayıtları (CC0) kullanıldı.
