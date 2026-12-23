# Paslı Yörünge

Kirlenmiş Dünya'nın yörüngesinde, hurdadan bir gemiyle başladığın uzay oyunu. Ticaret yap, korsanlarla it dalaşına gir, on farklı gemiyi satın al. Filonu kur, bir fraksiyona katıl, gezegen ele geçir. Korsan patronlarını avla, kaçak mal taşı, kara borsadan yasaklı silah al.

**[Oyunu aç](https://primeeven.github.io/pasli-yorunge/)**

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
| Q | Hızlı yol |
| E | Yanaş |
| M | Harita |
| C | Cezayı öde |
| T | Teslim ol |

Telefonda ekrandaki düğmelerle oynanır.

## Kodu değiştirmek

Kaynak dosyalar `src` klasöründe. Fiyatlar, gemiler ve silahlar `src/veri.js` içinde. Değişiklikten sonra `index.html` dosyasını yeniden oluştur.

```bash
node birlestir.js
```

Paslı Teneke'nin modeli Blender ile üretiliyor. `blender/hurda.py` dosyasını değiştirdikten sonra modeli yenile, ardından yukarıdaki komutu çalıştır.

```bash
pip install bpy pillow
```

```bash
python blender/hurda.py
```

3D çizim için [three.js](https://threejs.org) (MIT), kıtalar için [Natural Earth](https://www.naturalearthdata.com) verisi kullanıldı.
