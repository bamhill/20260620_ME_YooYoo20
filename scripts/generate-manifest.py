"""Scan F:\20260520_Yooyoo20\photos\ → per-phase JSON files + index."""
import json, re, os
from pathlib import Path

PHOTO_ROOT = Path(r'F:\20260520_Yooyoo20\photos')
OUT_DIR = Path(__file__).parent.parent / 'data/photos'
IMG_EXTS = {'.jpg','.jpeg','.png','.gif'}

PHASE_RANGES = [
    ('phase-0', 2007, 2010),
    ('phase-1', 2010, 2013),
    ('phase-2', 2013, 2019),
    ('phase-3', 2019, 2025),
    ('phase-4', 2025, 2030),
]
ORIGIN_YEAR = 2007

def parse_folder(name):
    m = re.match(r'^(\d{4})(\d{2})[_\s]+(\S+?)[_\s]+(.+)', name)
    if m:
        return {'year': int(m.group(1)), 'month': int(m.group(2)),
                'category': m.group(3), 'event': m.group(4)}
    return None

def route_phase(year):
    for pid, start, end in PHASE_RANGES:
        if start <= year <= end: return pid
    return 'phase-4'

if __name__ == '__main__':
    os.makedirs(OUT_DIR, exist_ok=True)
    result = {'origin': [], 'phase-0': [], 'phase-1': [], 'phase-2': [], 'phase-3': [], 'phase-4': []}
    total = 0

    for folder in sorted(PHOTO_ROOT.iterdir()):
        if not folder.is_dir(): continue
        info = parse_folder(folder.name)
        if not info: continue
        photos = []
        for img in sorted(folder.iterdir()):
            if img.suffix.lower() in IMG_EXTS:
                rel_path = str(img.relative_to(PHOTO_ROOT.parent)).replace('\\', '/')
                photos.append({'s': rel_path, 'c': info['category'], 't': f"{info['event']} · {info['year']}.{info['month']:02d}"})
                total += 1
        pid = route_phase(info['year'])
        result[pid].extend(photos)

    # Origin: 2007 birth/early photos
    origin = [p for p in result['phase-0'] if p['s'].startswith('photos/2007')][:10]
    result['origin'] = origin if origin else result['phase-0'][:10]

    # Write per-phase files
    index = {}
    for pid, photos in result.items():
        fname = f'{pid}.json'
        with open(OUT_DIR / fname, 'w', encoding='utf-8') as f:
            json.dump(photos, f, ensure_ascii=False)
        index[pid] = len(photos)
        print(f'  {pid}: {len(photos)} photos → {fname}')

    # Write index
    with open(OUT_DIR / 'index.json', 'w', encoding='utf-8') as f:
        json.dump(index, f)
    print(f'Total: {total} photos → {OUT_DIR}/')
