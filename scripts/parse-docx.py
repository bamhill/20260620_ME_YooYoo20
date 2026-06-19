"""Parse docx → events.json. Supports both table and paragraph formats."""
import json, re
from pathlib import Path
from docx import Document

BASE = Path(__file__).parent.parent
OUT = BASE / 'data/events.json'
PHASE_ORDER = ['phase-0','phase-1','phase-2','phase-3','phase-4']

def phase_for(year):
    y = int(year)
    if y <= 2010: return 'phase-0'
    if y <= 2013: return 'phase-1'
    if y <= 2019: return 'phase-2'
    if y <= 2025: return 'phase-3'
    return 'phase-4'

def guess_type(text):
    for t, ks in [
        ('成长',['出生','周岁','走路','说话','长大','身高','体重']),
        ('学习',['学','书','考试','成绩','毕业','录取','班','课','比赛','竞赛','赛','园','小学','初中','高中','大学','师范','军训','志愿']),
        ('生活',['回家','玩','游','吃','病','院','家','过年','暑假','寒假','生日','节','拍照','洗','出行']),
        ('好友',['小','晓晓','彤彤','兮兮','一起','朋友','聚会']),
        ('文体',['画','书法','笛','舞','体','运动','球','围棋','段','级'])]:
        if any(k in text for k in ks): return t
    return '生活'

def parse_table_events(docx_path):
    """Parse table format: col0=YYYYMM, col1=title, col2=detail, col3=type"""
    doc = Document(str(docx_path))
    events = []
    for table in doc.tables:
        for row in table.rows:
            cells = [c.text.strip() for c in row.cells]
            if len(cells) < 3: continue
            time_str = cells[0]
            title = cells[1]
            detail = cells[2] if len(cells) > 2 else title
            evt_type = cells[3] if len(cells) > 3 and cells[3] else guess_type(title+detail)

            # Match YYYYMM or YYYY.MM or YYYY-MM
            m = re.match(r'(\d{4})[.\-]?(\d{2})', time_str)
            if not m: continue
            year, month = m.group(1), m.group(2)
            # Skip header rows
            if title in ('事件','时间'): continue

            events.append({
                'year': year,
                'month': month,
                'title': title[:80],
                'detail': detail[:200] if detail != title else title[:80],
                'type': evt_type
            })
    return events

if __name__ == '__main__':
    all_events = []
    for f in [BASE/'00_origin/时间脉络Y20.docx', BASE/'00_origin/事件表.docx']:
        if f.exists():
            print(f'Parsing: {f.name}')
            evts = parse_table_events(f)
            all_events.extend(evts)
            print(f'  → {len(evts)} events')

    # Filter: skip entries with newlines in title (summary table rows)
    all_events = [e for e in all_events if '\n' not in e['title'] and len(e['title']) < 30]

    # Deduplicate
    seen = set()
    unique = []
    for e in all_events:
        key = (e['year'], e['month'], e['title'][:20])
        if key not in seen:
            seen.add(key)
            unique.append(e)

    by_phase = {}
    for e in unique:
        pid = phase_for(e['year'])
        by_phase.setdefault(pid, []).append(e)

    result = [{'id': pid, 'events': sorted(by_phase.get(pid,[]), key=lambda x:(x['year'],x['month']))} for pid in PHASE_ORDER]

    with open(str(OUT), 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    total = sum(len(r['events']) for r in result)
    print(f'Total: {total} events → {OUT}')
    for r in result:
        print(f'  {r["id"]}: {len(r["events"])} events')
