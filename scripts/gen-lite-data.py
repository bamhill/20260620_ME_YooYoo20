"""从 public/photos/ 生成精简版照片 JSON"""
import os, json, re
from collections import defaultdict

local_root = 'public/photos'
local_files = set()
for root, dirs, files in os.walk(local_root):
    for f in files:
        if f.lower().endswith(('.jpg','.jpeg','.png','.gif','.webp')):
            full = os.path.join(root, f).replace('\\', '/')
            rel = full.replace('public/', '', 1)
            local_files.add(rel)

print(f'Local photos: {len(local_files)}')

phases = ['phase-0','phase-1','phase-2','phase-3','phase-4']
os.makedirs('data/photos-lite', exist_ok=True)

for pid in phases:
    src_json = f'data/photos/{pid}.json'
    if not os.path.exists(src_json):
        continue
    full_data = json.load(open(src_json, encoding='utf-8'))
    lite_data = [p for p in full_data if p['s'] in local_files]
    out = f'data/photos-lite/{pid}.json'
    json.dump(lite_data, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'{pid}: {len(lite_data)} / {len(full_data)} photos')

src_origin = 'data/photos/origin.json'
if os.path.exists(src_origin):
    full_origin = json.load(open(src_origin, encoding='utf-8'))
    lite_origin = [p for p in full_origin if p['s'] in local_files]
    json.dump(lite_origin, open('data/photos-lite/origin.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'origin: {len(lite_origin)} / {len(full_origin)} photos')

for pid in phases:
    lite_json = f'data/photos-lite/{pid}.json'
    if not os.path.exists(lite_json):
        continue
    data = json.load(open(lite_json, encoding='utf-8'))
    initial = data[:100]
    json.dump(initial, open(f'data/photos-lite/{pid}-initial.json', 'w', encoding='utf-8'), ensure_ascii=False)
    by_year = defaultdict(list)
    for p in data:
        m = re.search(r'photos/(\d{4})', p['s'])
        y = m.group(1) if m else 'unknown'
        by_year[y].append(p)
    idx = {}
    for y, photos in sorted(by_year.items()):
        json.dump(photos, open(f'data/photos-lite/{pid}-{y}.json', 'w', encoding='utf-8'), ensure_ascii=False)
        idx[y] = len(photos)
    json.dump(idx, open(f'data/photos-lite/{pid}-index.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'{pid} lite: {len(data)} photos, {len(idx)} years')

print('Done')
