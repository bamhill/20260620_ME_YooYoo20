import './style.css';
import { renderSidebar, initSidebarSync } from './sidebar.js';
import { renderHero } from './hero.js';
import { renderOrigin } from './origin.js';
import { renderStage, updatePhotos, stashPhotos, selectYear, resetYear, getAllPhotos } from './timeline.js';
import { initLightbox } from './lightbox.js';
import { renderQuotes } from './quotes.js';
import { renderEnding } from './ending.js';

// ── Helpers ──
function initYearFilter() {
  document.addEventListener('click', async (e) => {
    const trigger = e.target.closest('.ea-yr, .ea-fp');
    if (!trigger) return;
    const item = trigger.closest('.ea-item');
    if (!item) return;
    const phaseId = item.dataset.phase;
    const year = item.dataset.year;
    const wasActive = item.classList.contains('ea-active');

    document.querySelectorAll(`.ea-item[data-phase="${phaseId}"]`)
      .forEach(i => i.classList.remove('ea-active'));

    if (wasActive) {
      resetYear(phaseId);
    } else {
      item.classList.add('ea-active');
      if (!yearLoaded[phaseId] || !yearLoaded[phaseId].has(year)) {
        await loadYearPhotos(phaseId, year);
      }
      selectYear(phaseId, year);
    }
  });
}

function initScrollReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('revealed'); });
  }, {threshold:0.12,rootMargin:'0px 0px -30px 0px'});
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ── Photo data helpers ──
const DP = typeof __DATA_PATH__ !== 'undefined' ? __DATA_PATH__ : './data';
const yearLoaded = {}; // phaseId → Set of loaded years

function getPhotoData(key) {
  if (window.__PHOTO_DATA__ && window.__PHOTO_DATA__[key]) {
    return window.__PHOTO_DATA__[key];
  }
  return null;
}

async function fetchPhotoJSON(key) {
  var d = getPhotoData(key);
  if (!d) {
    const resp = await fetch(`${DP}/photos/${key}.json?v=4`);
    d = await resp.json();
  }
  return d;
}

async function loadPhotos(phaseId) {
  const cached = getAllPhotos(phaseId);
  if (cached) return cached;
  try {
    const data = await fetchPhotoJSON(phaseId + '-initial');
    stashPhotos(phaseId, data);
    return data;
  } catch(e) { return []; }
}

async function loadYearPhotos(phaseId, year) {
  if (!yearLoaded[phaseId]) yearLoaded[phaseId] = new Set();
  if (yearLoaded[phaseId].has(year)) return [];
  try {
    const data = await fetchPhotoJSON(phaseId + '-' + year);
    yearLoaded[phaseId].add(year);
    stashPhotos(phaseId, data, true); // append mode
    return data;
  } catch(e) { return []; }
}

async function loadNextYear(phaseId) {
  try {
    const idx = await fetchPhotoJSON(phaseId + '-index');
    const years = Object.keys(idx).sort();
    for (const y of years) {
      if (!yearLoaded[phaseId] || !yearLoaded[phaseId].has(y)) {
        await loadYearPhotos(phaseId, y);
        return;
      }
    }
  } catch(e) {
    console.error('loadNextYear failed:', e);
  }
}
window._loadNextYear = loadNextYear;

function initPhotoObserver() {
  const observer = new IntersectionObserver(async (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = entry.target;
      if (!section.id.startsWith('phase-') || section.dataset.photosLoaded) continue;
      section.dataset.photosLoaded = '1';
      const photos = await loadPhotos(section.id);
      updatePhotos(section.id, photos);
    }
  }, {rootMargin:'400px 0px'});
  document.querySelectorAll('section[id^="phase-"]').forEach(s => observer.observe(s));
}

// ── Init ──
async function init() {
  const startTime = Date.now();
  const MIN = 1500;
  try {
    var site, eventsData;
    var siteEl = document.getElementById('site-data');
    if (siteEl) {
      site = JSON.parse(siteEl.textContent);
      eventsData = JSON.parse(document.getElementById('events-data').textContent);
    } else {
      const [s, e] = await Promise.all([fetch('./data/site.json'), fetch('./data/events.json')]);
      site = await s.json(); eventsData = await e.json();
    }

    var originPhotos = getPhotoData('origin') || [];
    if (!originPhotos.length) {
      try { originPhotos = await fetchPhotoJSON('origin'); } catch(e) {}
    }

    var worksData = {doodles:[], calligraphy:[], essays:[]};
    var worksEl = document.getElementById('works-data');
    if (worksEl) {
      try { worksData = JSON.parse(worksEl.textContent); } catch(e) {}
    }

    const elapsed = Date.now() - startTime;
    setTimeout(() => document.getElementById('loading-screen')?.classList.add('hidden'), Math.max(0, MIN - elapsed));

    renderSidebar(site);
    renderHero(site.hero);
    renderOrigin(site.origin, originPhotos);

    const phaseRanges = [
      {id:'phase-0', min:2007, max:2010},
      {id:'phase-1', min:2011, max:2013},
      {id:'phase-2', min:2014, max:2019},
      {id:'phase-3', min:2020, max:2025},
      {id:'phase-4', min:2026, max:9999},
    ];
    function getPhaseWorks(phaseId, cat) {
      const range = phaseRanges.find(r => r.id === phaseId);
      if (!range) return [];
      return (worksData[cat]||[]).filter(w => {
        var y = parseInt(w.year);
        return y >= range.min && y <= range.max;
      });
    }

    // Parallel photo loading
    const photoPromises = site.phases.map(p => loadPhotos(p.id));
    const photosResults = await Promise.all(photoPromises);

    for (let i = 0; i < site.phases.length; i++) {
      const phase = site.phases[i];
      const evts = (eventsData.find(e => e.id === phase.id) || {}).events || [];
      const creative = {doodles: getPhaseWorks(phase.id, 'doodles'), calligraphy: getPhaseWorks(phase.id, 'calligraphy')};
      renderStage(phase, evts, photosResults[i], creative, null);
    }

    renderQuotes(site.quotes);
    renderEnding(site.ending);

    initLightbox();
    initSidebarSync();
    initYearFilter();
    initScrollReveal();
    initPhotoObserver();
  } catch (err) {
    console.error('Init failed:', err);
    var app = document.getElementById('hero');
    if (app) app.innerHTML = '<div style="text-align:center;padding:120px 24px;color:var(--ink-s)">加载失败: ' + err.message + '<br>请刷新页面重试</div>';
    document.getElementById('loading-screen')?.classList.add('hidden');
  }
}

init();
