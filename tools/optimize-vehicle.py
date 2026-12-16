#!/usr/bin/env python3
"""Controlla un GLB scaricato, lo alleggerisce con gli strumenti presenti e prepara la voce per js/vehicles.js.
Non scarica nulla e non modifica js/vehicles.js: la voce stampata va incollata a mano dopo aver provato il modello."""
import argparse, io, json, os, re, shutil, struct, subprocess, sys, tempfile, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MISSING_DECODERS = re.compile('draco|meshopt|basisu', re.I)


def read_glb(path):
    """-> (json, blob binario); ValueError se il file non è un GLB 2.0 utilizzabile dal viewer."""
    with open(path, 'rb') as f:
        b = f.read()
    if len(b) < 20 or b[:4] != b'glTF':
        raise ValueError('non è un GLB (magic mancante)')
    version, total = struct.unpack('<II', b[4:12])
    if version != 2 or total != len(b):
        raise ValueError('GLB non 2.0 o troncato')
    n, kind = struct.unpack('<II', b[12:20])
    if kind != 0x4E4F534A:
        raise ValueError('primo blocco non JSON')
    j = json.loads(b[20:20 + n])
    bad = [e for e in j.get('extensionsRequired', []) if MISSING_DECODERS.search(e)]
    if bad:
        raise ValueError('richiede decoder non inclusi nell\'app: ' + ', '.join(bad))
    if any('uri' in x and not x['uri'].startswith('data:') for x in j.get('buffers', []) + j.get('images', [])):
        raise ValueError('usa file esterni: serve un GLB autonomo')
    if not j.get('meshes'):
        raise ValueError('nessuna mesh')
    return j, b[28 + n:]


def stats(j, size):
    tri = 0
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            if p.get('mode', 4) == 4:
                tri += j['accessors'][p.get('indices', p['attributes']['POSITION'])]['count'] // 3
    return {'triangles': tri, 'materials': [m.get('name', '') for m in j.get('materials', [])],
            'textures': len(j.get('textures', [])), 'bytes': size}


def webp(src, dst):
    """Ricodifica in WebP le immagini PNG/JPEG quando diventano più piccole (serve Pillow). -> quante"""
    from PIL import Image
    j, blob = read_glb(src)
    views, out, new = j.get('bufferViews', []), bytearray(), {}
    for img in j.get('images', []):
        if 'bufferView' not in img or img.get('mimeType') not in ('image/png', 'image/jpeg'):
            continue
        v = views[img['bufferView']]
        start = v.get('byteOffset', 0)
        im = Image.open(io.BytesIO(blob[start:start + v['byteLength']]))
        buf = io.BytesIO()
        im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB').save(buf, 'WEBP', quality=92, method=6, exact=True)
        if buf.tell() < v['byteLength']:
            new[img['bufferView']] = buf.getvalue()
            img['mimeType'] = 'image/webp'
    if new:
        for i, v in enumerate(views):
            start = v.get('byteOffset', 0)
            data = new.get(i, blob[start:start + v['byteLength']])
            out.extend(b'\0' * (-len(out) % 4))
            v['byteOffset'], v['byteLength'] = len(out), len(data)
            out.extend(data)
        out.extend(b'\0' * (-len(out) % 4))
        j['buffers'][0]['byteLength'] = len(out)
        # WebP senza immagine di riserva: GLTFLoader lo legge anche come source semplice (come innova.glb)
        js = json.dumps(j, separators=(',', ':')).encode()
        js += b' ' * (-len(js) % 4)
        with open(dst, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js
                    + struct.pack('<II', len(out), 0x004E4942) + bytes(out))
    return len(new)


def optimize(src, dst, ratio):
    """-> (passi eseguiti, passi saltati). Mai dichiarare ciò che non è stato fatto."""
    done, skipped = [], []
    shutil.copyfile(src, dst)
    tool = shutil.which('gltf-transform')
    steps = ([('decimazione', ['simplify', '--ratio', str(ratio)])] if ratio < 1 else []) + \
        [('texture WebP', ['webp', '--quality', '92']), ('quantizzazione', ['quantize'])]
    if ratio >= 1:
        skipped.append('decimazione (non richiesta: usa --ratio)')
    for label, cmd in steps:
        if tool:
            with tempfile.TemporaryDirectory() as tmp:
                out = os.path.join(tmp, 'o.glb')
                r = subprocess.run([tool, cmd[0], dst, out, *cmd[1:]], capture_output=True, text=True)
                if r.returncode == 0 and os.path.isfile(out):
                    shutil.copyfile(out, dst)
                    done.append(label + ' (gltf-transform)')
                else:
                    skipped.append(label + ' (gltf-transform ha dato errore: ' + (r.stderr or r.stdout).strip()[-200:] + ')')
        elif label == 'texture WebP':
            try:
                n = webp(dst, dst)
                (done if n else skipped).append('texture WebP (%d immagini, Pillow)' % n if n else 'texture WebP (nessuna immagine da ridurre)')
            except ImportError:
                skipped.append('texture WebP (né gltf-transform né Pillow)')
        else:
            skipped.append(label + ' (gltf-transform non installato)')
    return done, skipped


def known_ids(manifest):
    with open(os.path.join(ROOT, 'js', 'vehicles.js'), encoding='utf-8') as f:
        ids = set(re.findall(r"\bid:'([^']+)'", f.read()))
    return ids | {v['id'] for v in manifest['vehicles']}


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
                                epilog='Esempio:\n  python3 -I tools/optimize-vehicle.py scaricato.glb --id <id> --name "<nome>" '
                                       '--author "<autore>" --license "<licenza>" --source <url>\n  python3 -I tools/optimize-vehicle.py models/innova.glb --validate')
    a.add_argument('input', help='GLB scaricato')
    a.add_argument('--validate', action='store_true', help='controlla e conta soltanto, non scrive nulla')
    a.add_argument('--manifest-only', action='store_true', help='copia il GLB senza modificarlo e scrive il manifest')
    a.add_argument('--id', help='identificativo: minuscole, cifre, trattini')
    a.add_argument('--name')
    a.add_argument('--author', help='autore da citare')
    a.add_argument('--license', help='licenza verificata, es. "CC BY 4.0"')
    a.add_argument('--license-url', default='')
    a.add_argument('--source', help='pagina da cui è stato scaricato')
    a.add_argument('--rotation-y', type=float, default=0, help='gradi; 180 se il muso risulta dietro')
    a.add_argument('--ratio', type=float, default=1.0, help='frazione di triangoli da tenere (richiede gltf-transform)')
    a.add_argument('--out-dir', default=os.path.join(ROOT, 'models'), help='default: models/')
    o = a.parse_args()
    try:
        if not os.path.isfile(o.input):
            raise ValueError('file mancante: ' + o.input)
        before = stats(read_glb(o.input)[0], os.path.getsize(o.input))
        if o.validate:
            print(json.dumps(before, indent=1, ensure_ascii=False))
            return
        missing = [k for k in ('id', 'name', 'author', 'license', 'source') if not (getattr(o, k) or '').strip()]
        if missing:
            raise ValueError('mancano: ' + ', '.join('--' + k for k in missing))
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', o.id):
            raise ValueError('--id non valido (minuscole, cifre, trattini)')
        if not 0 < o.ratio <= 1:
            raise ValueError('--ratio deve stare tra 0 e 1')
        man_path = os.path.join(o.out_dir, 'vehicles-manifest.json')
        manifest = {'vehicles': []}
        if os.path.isfile(man_path):
            with open(man_path, encoding='utf-8') as f:
                manifest = json.load(f)
        dst = os.path.join(o.out_dir, o.id + '.glb')
        if o.id in known_ids(manifest) or os.path.exists(dst):
            raise ValueError('id già usato: ' + o.id)
        os.makedirs(o.out_dir, exist_ok=True)
        if o.manifest_only:
            shutil.copyfile(o.input, dst)
            done, skipped = [], ['ottimizzazione (--manifest-only)']
        else:
            done, skipped = optimize(o.input, dst, o.ratio)
        after = stats(read_glb(dst)[0], os.path.getsize(dst))
    except (ValueError, KeyError, OSError) as e:
        sys.exit('ERRORE: %s' % e)
    entry = {'id': o.id, 'name': o.name, 'author': o.author, 'license': o.license, 'licenseUrl': o.license_url, 'source': o.source,
             'version': datetime.date.today().strftime('%Y%m%d') + '.1', 'url': 'models/%s.glb' % o.id}
    if o.rotation_y:
        entry['rotationY'] = o.rotation_y
    if any(s.startswith(('decimazione (g', 'quantizzazione (g', 'texture WebP (')) for s in done):
        entry['modified'] = 'alleggerito'
    manifest['vehicles'].append(dict(entry, original=before, optimized=after, done=done, skipped=skipped))
    with open(man_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=1, ensure_ascii=False)
    print('scritto', dst, '\nmanifest', man_path)
    print('fatto:', ', '.join(done) or 'nulla', '\nsaltato:', ', '.join(skipped) or 'nulla')
    print('triangoli %d -> %d, byte %d -> %d' % (before['triangles'], after['triangles'], before['bytes'], after['bytes']))
    print('materiali:', ', '.join(m or '(senza nome)' for m in after['materials']))
    print('\nVoce da incollare in LIST (js/vehicles.js):\n    ' + json.dumps(entry, ensure_ascii=False) + ',')


if __name__ == '__main__':
    main()
