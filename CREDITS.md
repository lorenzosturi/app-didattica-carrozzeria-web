# Crediti e licenze

## Veicolo 3D della home
- **Toyota Innova Zenix 2023** — modello 3D di **3DShowroom**
- Fonte: https://sketchfab.com/3d-models/toyota-kijang-innova-zenix-2023-highpoly-c8e1bbc9292b4e198dba839c32f02fa9
- Licenza: **CC BY 4.0** — https://creativecommons.org/licenses/by/4.0/
- **Modifiche**: geometria semplificata (da 871.781 a 330.000 triangoli, carrozzeria verniciata intatta) e quantizzata, materiali uguali uniti, texture in WebP
  alla stessa risoluzione; in app vernice e vetro ritoccati per il telefono. Targa e loghi invariati.
- File: `models/innova.glb`, copia incorporata `js/vendor/innova-model.js`; si rigenera con `tools/optimize-innova.py`.
- Toyota e Innova sono marchi dei rispettivi titolari; la licenza del modello non riguarda i marchi.

## Veicolo 3D delle postazioni
- **Car Concept** (Khronos glTF Sample Assets)
- Autore modello e texture: **Eric Chadwick**; © 2024 **Darmstadt Graphics Group GmbH**
- Licenza: **CC BY 4.0** — https://creativecommons.org/licenses/by/4.0/
- Fonte: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept
- Base di partenza (dominio pubblico/CC0, di Unity Fan): https://sketchfab.com/3d-models/free-concept-car-004-public-domain-cc0-4cba124633eb494eadc3bb0c4660ad7e
- Scaricato il 2026-12-13. **Modifiche**: rimossi i loghi Khronos e 3D Commerce (texture sostituite da tinte piatte),
  tolte le varianti colore, texture ridotte a 1024 px in WebP, geometria quantizzata.
  In app la portiera destra è infittita per mostrare l'ammaccatura.
- File: `models/car-concept.glb`, copia incorporata `js/vendor/car-model.js`, render `js/vendor/door-bg.js`.

## Librerie
- **three.js** r170 (licenza MIT, `js/vendor/three.LICENSE.txt`): three, GLTFLoader, OrbitControls, RoomEnvironment,
  TessellateModifier uniti in `js/vendor/three.bundle.js`.

## Immagini
- `img/mustang.jpg`: foto fornita dal docente, non più mostrata in home; resta sfondo di alcune prove 2D e riserva del veicolo didattico; marchi e scritte coperti.
- `img/door.jpg`, `materiali-originali/`: sorgenti del docente, non mostrati dall'app (contengono marchi).

## Font
- Barlow (SIL Open Font License), in `fonts/`.
