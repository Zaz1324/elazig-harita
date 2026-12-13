# Elazığ - Kuşbakışı Harita

Elazığ için sinematik bir 3B kuşbakışı harita. Haritadaki noktalara tıklayınca kamera bulutların içinden uçar ve ilgili sayfa açılır. Her şey ziyaretçinin tarayıcısında çizilir (three.js, WebGL); sunucu yalnızca statik dosya verir.

## Sayfalar

| Adres | İçerik |
|---|---|
| `#/tarihce` | Elazığ'ın tarihçesi, bölümlere ayrılmış katalog sayfası |
| `#/harput` | Harput Kalesi 3B galeri (`assets/harput/galeri.html`) |
| `#/badem` | Badem şekeri: şekerci dükkânı, çini kâseye dökülen şekerler |
| `#/hali` | Taş odada katlanıp taşınabilen kilim (kumaş simülasyonu) |
| `#/motifler` | En bilinen 10 kilim motifi ve anlamları |
| `#/mermer` | Vişne mermeri (`assets/mermer/visne.html`) |
| `#/kadin` | Kadınların önemi |

## Çalıştırma

    python3 -m http.server 8765

Sonra http://127.0.0.1:8765/ adresini açın. Yayın için `index.html`, `css/`, `js/` ve `assets/` klasörlerini herhangi bir statik sunucuya koymak yeter.

## Geliştirme

    npm ci
    ./build.sh          # src/ -> js/, sonra python3 -m http.server 8765

## Yayın (AWS Amplify veya başka statik barındırma)

    npm ci
    npm run build       # yayınlanacak site dist/ klasörüne yazılır

- Kök dizin: depo kökü (`package.json` burada)
- Build komutu: `npm run build`
- Çıktı dizini: `dist`
- Amplify ayarları `amplify.yml` dosyasında hazır.

| Yol | Ne var |
|---|---|
| `src/app.js` | Yönlendirme, sayfa kurucuları, kartlar |
| `src/map.js` | 3B arazi, uçuş, bulutlar |
| `src/model.js` | Badem kâsesi ve dökülme |
| `src/kilim.js` | Kilim odası ve kumaş çözücü |
| `src/motifs.js` | Motif sayfası |
| `src/stone.js` | Vişne sayfasındaki yerel taş görüntüleyici |
| `src/places.js` | Metinler, koordinatlar, kaynaklar |
| `css/` | Stiller |
| `js/` | `./build.sh` çıktısı (elle düzenlenmez) |

Görsel ve veri kaynakları: `DESIGN.md`, `research.md`, `assets/photos/credits.json`.
