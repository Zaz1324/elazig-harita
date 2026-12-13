# DESIGN

## Direction contract

THESIS: Elazığ is shown as land, not as an icon map. Real terrain under evening light, and pages that read like a museum catalogue. Refuses the category default of a flat pin map with cards.

OWN-WORLD: Map: real Sentinel-2 imagery on SRTM relief, low warm sun, haze, cloud layer. Labels are small serif caps on thin leader lines. Pages: catalogue paper (#EFE7D6) with fine grain, ink #2B231C, one accent from the subject: vişne mermeri red #6B1E23. EB Garamond text, Libre Caslon Display headings. Hairline rules, no cards, no rounded boxes.

STORY: The visitor sees the whole province, picks a place, flies down through cloud, and reads. Back returns to the sky.

FIRST VIEWPORT: Full-bleed 3D terrain, camera high in the south looking north (portrait screens: from the west looking east), framed on the five places. "Elazığ" set small at top-left; five labelled points on the land. No hero text block.

FORM: seed: none (pinned) - "kuşbakışı, sinematik ve interaktif bir harita", "klasik, krem renkli, zarif bir editoryal tasarım ... sağ ve sol kenarlarda ekranın dışına taşan ... tarihi fotoğraflar".

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Motion

One authored moment: the descent through cloud (about 2.6 s, exponential ease-out), then a paper fade. History page: side photos crossfade with a slight blur and drift when a new section enters. prefers-reduced-motion: cut flight, plain fade.

## Provenance

- assets/terrain/sat*.jpg: Sentinel-2 cloudless 2016, EOX IT Services GmbH, CC BY 4.0 (contains modified Copernicus Sentinel data 2016).
- assets/terrain/height.bin: AWS Terrain Tiles (Mapzen; SRTM and other public DEMs).
- assets/photos/*: Wikimedia Commons, see assets/photos/credits.json.
- assets/models/cini-badem.glb: user supplied (~/Badem/Cini-web.zip), çini bowl with baked pour animation.
- assets/backdrops/kadin-tezgah.jpg: AI generated (Higgsfield soul_location), representative loom room, no people; not documentary.
- assets/kilim/floor.jpg, wall.jpg: AI generated seamless textures (Higgsfield gpt_image_2_6). kilim.webp, wool.webp, fiber.webp and the cloth solver: user supplied (~/Belgeler/Kilim); fiber.webp from Poly Haven Dirty Carpet.
- assets/motifler/*.jpg: AI generated kilim motif close-ups (Higgsfield gpt_image_2_6); motif meanings follow English Wikipedia "Kilim motifs".
- assets/harput/galeri.html, assets/mermer/visne.html: user supplied pages; the Vişne stone is drawn locally by src/stone.js instead of Sketchfab (model credit in assets/mermer/KAYNAK.txt).
- assets/backdrops/badem-sekerci.jpg: generated with Higgsfield Soul Location (2026-12-13), labelled on the page as a representative AI image.
