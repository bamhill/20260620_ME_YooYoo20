// Stage renderer + photo wall module (self-contained: 渲染 + 懒加载 + 类别/年份筛选)
import { typeColor } from './utils.js';

const INITIAL = 30;
const MORE_STEP = 30;
const loadedCount = {}; // phaseId → number of loaded photos (default view)
const yearCount = {};    // phaseId → number of loaded photos (year view)
const ALL_PHOTOS = {}; // phaseId → photos[]

function sortByPath(a, b) { return (a.s || '').localeCompare(b.s || '', 'zh'); }

function fpIcon(color) {
  return `<svg viewBox="0 0 48 64" width="36" height="46"><ellipse cx="24" cy="36" rx="14" ry="17" fill="${color}" opacity=".5"/><ellipse cx="10" cy="18" rx="5" ry="7" fill="${color}" opacity=".6" transform="rotate(-14,10,18)"/><circle cx="15" cy="12" r="2.2" fill="${color}" opacity=".35"/><circle cx="22" cy="9" r="2.4" fill="${color}" opacity=".35"/><circle cx="29" cy="8" r="2.2" fill="${color}" opacity=".3"/></svg>`;
}

function renderPis(photos) {
  return photos.map(p => {
    var m = p.s.match(/photos\/(\d{4})/);
    var year = m ? m[1] : '';
    return `<div class="pi" data-cat="${p.c||''}" data-year="${year}"><img src="${encodeURI(p.s)}" alt="" loading="lazy"><div class="cap">${p.t||''}</div></div>`;
  }).join('');
}

function renderEventAxis(phase, byYear) {
  const years = Object.keys(byYear).sort();
  if (!years.length) return '';
  const waveOffsets = years.map((_, i) => {
    const t = i / Math.max(years.length, 1);
    return Math.round(Math.cos(t * Math.PI * 1.5) * 16);
  });
  const axisHTML = years.map((y, i) => {
    const evts = byYear[y];
    const types = [...new Set(evts.map(e => e.type))];
    const miniDots = types.map(t => `<span class="ea-md" style="background:${typeColor(t)}"></span>`).join('');
    const mainColor = typeColor(evts[0].type);
    const cardItems = evts.slice(0,4).map(e =>
      `<div class="ea-card-row"><span class="ea-card-tag" style="background:${typeColor(e.type)}">${e.type}</span>${e.title}</div>`
    ).join('');
    return `<div class="ea-item" data-year="${y}" data-phase="${phase.id}" style="--wy:${waveOffsets[i]}px">
      <div class="ea-mini">${miniDots}</div>
      <div class="ea-fp">${fpIcon(mainColor)}</div>
      <span class="ea-yr">${y}</span>
      <div class="ea-card"><div class="ea-card-yr">${y}</div>${cardItems}${evts.length>4?`<div class="ea-card-row">+${evts.length-4} 条</div>`:''}</div>
    </div>`;
  }).join('');
  return `<div class="ea-wrap"><div class="ea-row"><span class="ea-label">事件轴</span><svg class="ea-wave" viewBox="0 0 1000 80" preserveAspectRatio="none"><path d="M0,40 Q125,${40-waveOffsets[0]*2} 250,${40-waveOffsets[Math.min(1,waveOffsets.length-1)]*2||40} Q375,${40+waveOffsets[Math.min(2,waveOffsets.length-1)]*2||40} 500,${40+waveOffsets[Math.min(3,waveOffsets.length-1)]*2||40} Q625,${40-waveOffsets[Math.min(4,waveOffsets.length-1)]*2||40} 750,${40-waveOffsets[Math.min(5,waveOffsets.length-1)]*2||40} Q875,${40+waveOffsets[Math.min(6,waveOffsets.length-1)]*2||40} 1000,40" fill="none" stroke="var(--dot)" stroke-width="3" opacity=".5" filter="url(#wave-ink)"/></svg>${axisHTML}</div></div>`;
}

function renderTimeline(byYear) {
  const years = Object.keys(byYear).sort();
  return years.slice(0,6).map(y => {
    const evts = byYear[y];
    const key = evts.filter(e => e.type==='成长'||e.type==='学习').slice(0,2);
    if (!key.length) key.push(...evts.slice(0,2));
    return `<div class="fp-yr"><div class="fp-yr-hd">${y}年</div><ul class="fp-ev">` +
      key.map(e => `<li><span class="mo">${e.month||''}</span>${e.title}</li>`).join('') + `</ul></div>`;
  }).join('');
}

function buildFilterPills(photos, phaseId) {
  var cats = [...new Set(photos.map(p => p.c).filter(Boolean))];
  if (!cats.length) return '';
  return `<div class="pw-filter" data-phase="${phaseId}"><span class="pw-pill active" data-cat="all">全部</span>${cats.map(c => `<span class="pw-pill" data-cat="${c}">${c}</span>`).join('')}</div>`;
}

function buildPhotosHTML(photos, phaseId, yearLabel) {
  if (!photos || !photos.length) return '<p style="color:var(--ink-d);font-size:.7rem;padding:20px 0">照片加载中...</p>';
  const yMode = !!yearLabel;
  setCount(phaseId, Math.min(INITIAL, photos.length), yMode);
  const count = getCount(phaseId, yMode);
  return buildFilterPills(photos, phaseId) +
    (yearLabel ? `<p style="font-size:.68rem;color:var(--ink-d);margin-bottom:8px">${yearLabel}</p>` : '') +
    `<div class="pw" data-phase="${phaseId}">${renderPis(photos.slice(0, count))}</div>` +
    (photos.length > count ? `<div class="pw-more" data-phase="${phaseId}">+ ${photos.length - count} 张照片</div>` : '');
}

// Common: slice + render + insert + update count + update button
function getCount(phaseId, yearMode) {
  return yearMode ? (yearCount[phaseId] || 0) : (loadedCount[phaseId] || 0);
}
function setCount(phaseId, val, yearMode) {
  if (yearMode) yearCount[phaseId] = val;
  else loadedCount[phaseId] = val;
}

function appendMorePhotos(phaseId, photos, yearMode) {
  const pw = document.querySelector(`.pw[data-phase="${phaseId}"]`);
  if (!pw) return;
  const current = getCount(phaseId, yearMode);
  const next = Math.min(current + MORE_STEP, photos.length);
  pw.insertAdjacentHTML('beforeend', renderPis(photos.slice(current, next)));
  setCount(phaseId, next, yearMode);
  const more = pw.parentElement.querySelector('.pw-more');
  if (next >= photos.length) {
    if (more) more.remove();
  } else if (more) {
    more.textContent = '+ ' + (photos.length - next) + ' 张照片';
  }
}

// ── Exports ──

export function getAllPhotos(phaseId) {
  return ALL_PHOTOS[phaseId] || null;
}

export function renderYear(phaseId, year) {
  const wrap = document.querySelector(`.pw-wrap[data-phase="${phaseId}"]`);
  if (!wrap) return;
  const allPhotos = ALL_PHOTOS[phaseId] || [];
  if (year) {
    const filtered = allPhotos.filter(p => {
      var m = p.s.match(/photos\/(\d{4})/);
      return m && m[1] === year;
    });
    wrap._yearFiltered = filtered;
    wrap._yearActive = year;
    wrap.innerHTML = buildPhotosHTML(filtered, phaseId, year + ' 年 · ' + filtered.length + ' 张照片');
  } else {
    wrap._yearFiltered = null;
    wrap._yearActive = null;
    wrap.innerHTML = buildPhotosHTML(allPhotos, phaseId);
  }
}

export function selectYear(phaseId, year) { renderYear(phaseId, year); }
export function resetYear(phaseId) { renderYear(phaseId, null); }

export function renderStage(phase, events, photos, creative, certs) {
  const dot = phase.dotColor || 'var(--seal)';
  const section = document.getElementById(phase.id);
  if (!section) return;

  if (photos && photos.length) {
    photos.sort(sortByPath);
    ALL_PHOTOS[phase.id] = photos;
  }
  section.dataset.photosLoaded = '1';

  const byYear = {};
  events.forEach(e => { if (!byYear[e.year]) byYear[e.year] = []; byYear[e.year].push(e); });

  var creativeHTML = '', certHTML = '';
  if (creative) {
    if (creative.doodles && creative.doodles.length) creativeHTML += `<div class="sec-hd">创作时光</div><div class="cr-grid">${creative.doodles.map(d => `<div class="cr-card"><img src="${encodeURI(d.s||d.src)}" alt="" loading="lazy"><span class="cr-tag">涂鸦</span></div>`).join('')}</div>`;
    else creativeHTML += `<div class="sec-hd">创作时光</div><p style="font-size:.7rem;color:var(--ink-d)">暂无作品</p>`;
    if (creative.calligraphy && creative.calligraphy.length) creativeHTML += `<div class="sec-hd">翰 墨</div><div class="cr-grid">${creative.calligraphy.map(c => `<div class="cr-card"><img src="${encodeURI(c.s||c.src)}" alt="" loading="lazy"><span class="cr-tag">${c.label||'书法'}</span></div>`).join('')}</div>`;
    else creativeHTML += `<div class="sec-hd">翰 墨</div><p style="font-size:.7rem;color:var(--ink-d)">暂无作品</p>`;
  }
  if (certs && certs.length) certHTML = `<div class="sec-hd">证 书</div><div class="cr-grid">${certs.map(c => `<div class="cr-card"><img src="${c.s||c.src}" alt="" loading="lazy"><span class="cr-tag">${c.label||'证书'}</span></div>`).join('')}</div>`;
  var momHTML = phase.momNote ? `<div class="mom"><div class="mom-label">妈妈的话</div><p>${phase.momNote}</p></div>` : '';

  const [namePart, verbPart=''] = phase.name.split('·');
  section.innerHTML = `<div class="sec" style="--dot:${dot}">
    <div class="stage-hd reveal"><span class="stage-tag">第${phase.number}阶段</span><h2 class="stage-h2"><span class="name">${namePart}</span><span class="verb"> · ${verbPart}</span></h2><div class="stage-yr">${phase.years}</div><p class="stage-p">${phase.description||''}</p></div>
    ${renderEventAxis(phase, byYear)}
    <div class="twocol reveal"><div class="fp-tl">${renderTimeline(byYear)}</div><div class="pw-wrap" data-phase="${phase.id}">${buildPhotosHTML(photos, phase.id)}</div></div>
    ${creativeHTML}${certHTML}${momHTML}
  </div>`;
}

export function stashPhotos(phaseId, photos, append) {
  if (append && ALL_PHOTOS[phaseId]) {
    // Dedup and merge
    const seen = new Set(ALL_PHOTOS[phaseId].map(p => p.s));
    for (const p of photos) {
      if (!seen.has(p.s)) { ALL_PHOTOS[phaseId].push(p); seen.add(p.s); }
    }
    ALL_PHOTOS[phaseId].sort(sortByPath);
  } else {
    photos.sort(sortByPath);
    ALL_PHOTOS[phaseId] = photos;
  }
}

export function updatePhotos(phaseId, photos) {
  photos.sort(sortByPath);
  ALL_PHOTOS[phaseId] = photos;
  const wrap = document.querySelector(`.pw-wrap[data-phase="${phaseId}"]`);
  if (wrap) {
    wrap.innerHTML = buildPhotosHTML(photos, phaseId);
  }
}

const _loading = {};

export async function loadMore(phaseId) {
  if (_loading[phaseId]) return;
  _loading[phaseId] = true;
  try {
    const wrap = document.querySelector(`.pw-wrap[data-phase="${phaseId}"]`);
    if (!wrap) return;

    // Year view: expand from filtered set
    if (wrap._yearFiltered && wrap._yearActive) {
      appendMorePhotos(phaseId, wrap._yearFiltered, true);
      return;
    }

    // Default view: expand + lazy load next year
    const phasePhotos = ALL_PHOTOS[phaseId] || [];
    if ((loadedCount[phaseId] || 0) + MORE_STEP > phasePhotos.length && window._loadNextYear) {
      await window._loadNextYear(phaseId);
    }
    appendMorePhotos(phaseId, ALL_PHOTOS[phaseId] || [], false);
  } finally {
    _loading[phaseId] = false;
  }
}

// ── Event delegation (runs once at module load) ──
document.addEventListener('click', (e) => {
  const more = e.target.closest('.pw-more');
  if (more) { loadMore(more.dataset.phase); return; }
  const pill = e.target.closest('.pw-pill');
  if (pill) {
    const cat = pill.dataset.cat;
    const phase = pill.parentElement.dataset.phase;
    pill.parentElement.querySelectorAll('.pw-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const pw = document.querySelector(`.pw[data-phase="${phase}"]`);
    if (!pw) return;
    pw.querySelectorAll('.pi').forEach(pi => {
      pi.classList.toggle('hidden', cat !== 'all' && pi.dataset.cat !== cat);
    });
  }
});
