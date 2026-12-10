# Orbital Atlas

TÜBİTAK 2204 için Türkçe süperağır elementler eğitim sitesi. On ders, etkileşimli 3B orbital karşılaştırması, birinci iyonlaşma enerjisi grafiği ve kaynaklı elektron dizilimi matrisi içerir.

[Yayındaki site](https://qptimuss.github.io/superagir-elementler/)

## Yerelde aç

Depo klasöründe `python -m http.server 8000` çalıştır ve [yerel siteyi](http://localhost:8000/) aç. Site statik HTML, CSS ve JavaScript dosyalarıyla çalışır.

## Yayın

GitHub Pages, `main` dalının kök klasörünü yayımlar. `main` dalına gönderilen değişikliklerin yayın durumunu [Actions sekmesinden](https://github.com/Qptimuss/superagir-elementler/actions) izle.

## Eski sürüme dön

GitHub’da değişikliği içeren birleştirilmiş Pull Request sayfasından **Revert** seçeneğini kullan. Oluşan geri alma isteğini birleştirince site yeniden yayımlanır.

Doğrudan gönderilen bir değişiklik için **Commits** listesinden geri alınacak commit’in kodunu kopyala. Çalışma kopyanda bekleyen değişiklikler varsa önce onları kaydet.

```bash
git switch main
git pull --ff-only
git revert COMMIT_KODU
git push origin main
```

`COMMIT_KODU` yerine kopyaladığın kodu yaz. Geri alma, geçmişteki sürümleri koruyan yeni bir commit oluşturur. Birden fazla değişikliği geri alacaksan en yeni değişiklikten başla. Yayın durumunu **Actions** sekmesinden kontrol et.

## Veri kaynakları

Element kimlikleri IUPAC’a dayanır. `nist-data.js`, NIST ASD nötr atom sorgusunun 1–108 aralığındaki mevcut kayıtlarını taşır. 119–172 dizilimleri Fricke ve Soff’un Tablo I’inden, blok yerleşimleri Pyykkö’nün Şekil 3’ünden derlenmiştir. Seçilmiş teorik enerji ve iyon kayıtlarının kaynakları sitedeki **Kaynaklar ve yöntem** bölümünde ve kayıtların yanında yer alır.
