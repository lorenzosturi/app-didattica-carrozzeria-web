# Crediti e licenze

## Veicolo 3D
- **Car Concept** (Khronos glTF Sample Assets)
- Autore modello e texture: **Eric Chadwick**; © 2024 **Darmstadt Graphics Group GmbH**
- Licenza: **CC BY 4.0** — https://creativecommons.org/licenses/by/4.0/
- Fonte: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept
- Base di partenza (dominio pubblico/CC0, di Unity Fan): https://sketchfab.com/3d-models/free-concept-car-004-public-domain-cc0-4cba124633eb494eadc3bb0c4660ad7e
- Scaricato il 2026-12-13. **Modifiche**: rimossi i loghi Khronos e 3D Commerce (texture sostituite da tinte piatte),
  tolte le varianti colore, texture ridotte a 1024 px in WebP, geometria quantizzata.
  In app la portiera destra è infittita per mostrare l'ammaccatura.
- File: `models/car-concept.glb`, copia incorporata `js/vendor/car-model.js`, render `js/vendor/door-bg.js`.

## Auto realistica in home
- **City car (Car Park and Road Vehicle Fleet)** — 3DAssets.dev
- Licenza: **CC0 1.0 Universal** — https://creativecommons.org/publicdomain/zero/1.0/ (attribuzione non richiesta)
- Fonte: https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-city-car-033e3215
- Design generico originale, senza marchi, badge o targhe. Scaricato il 2026-12-14, nessuna modifica alla geometria.
- File: `models/city-car.glb` (1.022.376 byte), copia incorporata `js/vendor/city-car-model.js` per uso offline.
  In home porta i pulsanti 1-6 delle fasi; il modello didattico sopra resta nelle postazioni e negli strumenti.

## Librerie
- **three.js** r170 (licenza MIT, `js/vendor/three.LICENSE.txt`): three, GLTFLoader, OrbitControls, RoomEnvironment,
  TessellateModifier uniti in `js/vendor/three.bundle.js`.

## Immagini
- `img/mustang.jpg`: foto fornita dal docente, non più mostrata in home; resta sfondo di alcune prove 2D e riserva del veicolo didattico; marchi e scritte coperti.
- `img/door.jpg`, `materiali-originali/`: sorgenti del docente, non mostrati dall'app (contengono marchi).

## Font
- Barlow (SIL Open Font License), in `fonts/`.
