# Elazığ - Kuşbakışı Harita

Elazığ'ın tarihini ve kültürünü anlatan etkileşimli bir web sitesi. Açılışta şehrin üç boyutlu kuşbakışı haritası gelir. Haritadaki bir noktaya tıklayınca kamera bulutların içinden alçalır ve o yerin sayfası açılır.

Site tamamen statiktir: sunucu yalnızca dosya verir, bütün 3B çizim ve animasyonlar ziyaretçinin tarayıcısında çalışır.

## Sayfalar

| Adres | İçerik |
|---|---|
| `#/` | 3B arazi haritası: uydu görüntüsü, yükseklik verisi, bulutlar, tıklanabilir noktalar |
| `#/tarihce` | Elazığ'ın tarihçesi: 6 bölüm, 14 alt bölüm, yapışkan bölüm menüsü, arşiv fotoğrafları |
| `#/harput` | Harput Kalesi: 3B kale modeli, duraklı gezinti, fotoğraf galerisi |
| `#/badem` | Badem şekeri: şekerci dükkânı arka planı, çini kâseye dökülen şekerler |
| `#/hali` | Halı ve kilim dokuma: meşalelerle aydınlanan taş odada katlanıp taşınabilen kilim |
| `#/motifler` | En bilinen 10 kilim motifi ve anlamları |
| `#/mermer` | Vişne Çürüğü Mermeri: döndürülebilir 3B mermer taşı ve anlatım |
| `#/kadin` | Elazığ'ın Kadınları: anlatım, fotoğraf galerisi ve Badem Şekeri Atışı oyunu |

Her sayfada sağ altta bir soru-cevap yardımcısı bulunur. Hazır sorulardan biri seçilince o sayfanın içeriğinden cevap verir; internete bağlanmaz, yapay zekâ kullanmaz.

## Kullanılan teknolojiler

| Alan | Teknoloji |
|---|---|
| Dil | Saf JavaScript (ES modülleri), HTML, CSS. Framework yok. |
| 3B grafik | [three.js](https://threejs.org/) 0.187, WebGL 2 |
| 3B modeller | glTF / GLB (`GLTFLoader`), çini badem kâsesi |
| Kilim simülasyonu | Verlet tabanlı kumaş çözücü, gölge haritası, titreşen meşale ışıkları |
| Harita | Uydu dokusu ve yükseklik verisinden üretilen arazi ağı, sis ve bulut katmanları, kamera uçuşu |
| Paketleme | [esbuild](https://esbuild.github.io/): `src/` kodunu küçültüp parçalara böler (`js/`) |
| Yazı tipleri | EB Garamond (metin), Libre Caslon Display (başlıklar), yerel olarak sunulur |
| Görsel üretimi | Kilim duvar ve zemin dokuları, motif görselleri ve bazı arka planlar Higgsfield (GPT Image) ile üretildi |
| Yayın | AWS Amplify (statik barındırma), ayarlar `amplify.yml` içinde |

Harita verisi: Sentinel-2 cloudless uydu mozaiği (EOX, CC BY 4.0) ve AWS Terrain Tiles yükseklik verisi. Fotoğrafların çoğu Wikimedia Commons kaynaklıdır; ayrıntılar `assets/photos/credits.json` ve `DESIGN.md` dosyalarında.

## Performans

- Açılış ekranında bütün site (yaklaşık 27 MB) tek seferde önceden indirilir; sonrasında sayfalar beklemeden açılır. Liste her build'de `preload.json` dosyasına yazılır.
- Görseller sıkıştırılmıştır; ağır sayfalar yalnızca açıkken çizim yapar.
- Kilim sahnesinde gölgeler yalnızca kumaş hareket edince güncellenir.
- Ekran çözünürlüğü cihaza göre sınırlanır; `prefers-reduced-motion` ayarı açıksa animasyonlar azaltılır.
- Dosya adlarına sürüm damgası eklenir; yeni yayından sonra tarayıcı eski dosyayı kullanmaz.

## Çalıştırma

Gereken: Node.js 18 veya üstü, yerelde sunmak için Python 3.

    npm ci
    ./build.sh
    python3 -m http.server 8765

Sonra tarayıcıda http://127.0.0.1:8765/ adresini açın.

## Yayın (AWS Amplify veya başka statik barındırma)

    npm ci
    npm run build       # yayınlanacak site dist/ klasörüne yazılır

| Ayar | Değer |
|---|---|
| Kök dizin | depo kökü |
| Build komutu | `npm run build` |
| Çıktı dizini | `dist` |

Amplify bu ayarları ve önbellek başlıklarını `amplify.yml` dosyasından okur. Site `#/` ile başlayan adresler kullandığı için yönlendirme kuralı gerekmez.

## Proje yapısı

| Yol | Ne var |
|---|---|
| `index.html` | Giriş sayfası |
| `src/app.js` | Yönlendirme, açılış ve ön yükleme, sayfa kurucuları, kartlar |
| `src/map.js` | 3B arazi, kamera uçuşu, bulutlar |
| `src/model.js` | Badem kâsesi ve şeker dökülmesi |
| `src/kilim.js` | Kilim odası ve kumaş çözücü |
| `src/motifs.js` | Kilim motifleri sayfası |
| `src/chat.js` | Soru-cevap yardımcısı |
| `src/stone.js` | Vişne sayfasındaki 3B taş |
| `src/places.js` | Metinler ve koordinatlar |
| `css/` | Stiller |
| `assets/` | Görseller, 3B modeller, harita verisi, yazı tipleri, gömülü sayfalar |
| `scripts/build.mjs` | Build betiği |
| `js/`, `dist/`, `preload.json` | Build çıktısı (elle düzenlenmez) |
