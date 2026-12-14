# Crediti e licenze

## Veicolo 3D (home e tutte le sezioni)
- **Toyota Innova Zenix 2023** — modello 3D di **3DShowroom**
- Fonte: https://sketchfab.com/3d-models/toyota-kijang-innova-zenix-2023-highpoly-c8e1bbc9292b4e198dba839c32f02fa9
- Licenza: **CC BY 4.0** — https://creativecommons.org/licenses/by/4.0/
- **Modifiche**: geometria semplificata (da 871.781 a 330.000 triangoli, carrozzeria verniciata intatta) e quantizzata, materiali uguali uniti, texture in WebP
  alla stessa risoluzione; in app vernice e vetro ritoccati per il telefono. Targa e loghi invariati.
- File: `models/innova.glb`, copia incorporata in `js/vendor/innova-model-1.js` … `innova-model-4.js`; si rigenera con `tools/optimize-innova.py`.
- In app le parti (portiera, parafanghi, vetri, ruote…) si ricavano da posizione e materiale, perché il modello è una mesh unica senza nomi di parte; l'ammaccatura deforma i vertici della portiera.
- Toyota e Innova sono marchi dei rispettivi titolari; la licenza del modello non riguarda i marchi.

## Librerie
- **three.js** r170 (licenza MIT, `js/vendor/three.LICENSE.txt`): three, GLTFLoader, OrbitControls e RoomEnvironment uniti in `js/vendor/three.bundle.js`.

## Immagini
- `img/door.jpg`, `materiali-originali/`: sorgenti del docente, non mostrati dall'app (contengono marchi).

## Font
- Barlow (SIL Open Font License), in `fonts/`.

## Foto del laboratorio
Foto reali del laboratorio scolastico fornite da Lorenzo (2026-12-14), ridimensionate e compresse per il web; riflesso di persona e marchi commerciali evidenti oscurati. Dati immagine in `js/photos-1.js` … `js/photos-4.js`, caricati al bisogno.
