"""Rebuild all photo JSON from local public/photos/ only"""
import os, json, re, shutil
from collections import defaultdict

local_root = 'public/photos'
phases = ['phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4']

full_json = {}
for pid in phases:
    src = f'data/photos/{pid}.json'
    if os.path.exists(src):
        full_json[pid] = json.load(open(src, encoding='utf-8'))

local_by_phase = {pid: [] for pid in phases}
for root, dirs, files in os.walk(local_root):
    for f in files:
        if not f.lower().endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
            continue
        full = os.path.join(root, f).replace('\\', '/')
        rel = full.replace('public/', '', 1)
        found = False
        for pid in phases:
            for item in full_json.get(pid, []):
                if item['s'] == rel:
                    local_by_phase[pid].append(item)
                    found = True
                    break
            if found:
                break
        if not found:
            m = re.search(r'photos/(\d{4})', rel)
            if m:
                yr = int(m.group(1))
                if yr <= 2010:
                    pid = 'phase-0'
                elif yr <= 2013:
                    pid = 'phase-1'
                elif yr <= 2019:
                    pid = 'phase-2'
                elif yr <= 2025:
                    pid = 'phase-3'
                else:
                    pid = 'phase-4'
                local_by_phase[pid].append({'s': rel, 'c': '', 't': ''})

for pid in phases:
    items = local_by_phase[pid]
    print(f'{pid}: {len(items)} photos')
    if items:
        json.dump(items, open(f'data/photos/{pid}.json', 'w', encoding='utf-8'), ensure_ascii=False)
        initial = items[:100]
        json.dump(initial, open(f'data/photos/{pid}-initial.json', 'w', encoding='utf-8'), ensure_ascii=False)
        # Year files: exclude items already in initial to avoid duplicates
        initial_paths = {p['s'] for p in initial}
        by_year = defaultdict(list)
        for p in items:
            if p['s'] in initial_paths:
                continue  # already in initial, no need to duplicate
            m = re.search(r'photos/(\d{4})', p['s'])
            y = m.group(1) if m else 'unknown'
            by_year[y].append(p)
        idx = {}
        for y, photos in sorted(by_year.items()):
            json.dump(photos, open(f'data/photos/{pid}-{y}.json', 'w', encoding='utf-8'), ensure_ascii=False)
            idx[y] = len(photos)
        json.dump(idx, open(f'data/photos/{pid}-index.json', 'w', encoding='utf-8'), ensure_ascii=False)

# Origin
if os.path.exists('data/photos/origin.json'):
    origin_items = []
    for item in json.load(open('data/photos/origin.json', encoding='utf-8')):
        if os.path.exists('public/' + item['s']):
            origin_items.append(item)
    if origin_items:
        json.dump(origin_items, open('data/photos/origin.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'origin: {len(origin_items)} photos')

# Sync to public/data/photos/ so Vite copies them to dist
import shutil
os.makedirs('public/data/photos', exist_ok=True)
for f in os.listdir('data/photos'):
    if f.endswith('.json'):
        shutil.copy2(os.path.join('data/photos', f), os.path.join('public/data/photos', f))
print('Synced to public/data/photos/')

print('Done')
