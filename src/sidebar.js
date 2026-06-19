// Sidebar: cover + 5-stage timeline + footer, with scroll sync
import { PHASE_DOTS } from './utils.js';

export function renderSidebar(data) {
  const items = data.phases.map((p, i) =>
    `<div class="s-stage" data-phase="${p.id}" style="--dot:${PHASE_DOTS[i]}">
      <div class="s-dot" style="background:${PHASE_DOTS[i]};border-color:var(--paper);box-shadow:0 0 0 2px ${PHASE_DOTS[i]}"></div>
      <div class="s-stage-num">${p.number}</div>
      <div class="s-stage-title">${p.name}</div>
      <div class="s-stage-years">${p.years.replace(/·.*?·/,'').trim()}</div>
    </div>`
  ).join('');

  document.getElementById('sidebar').innerHTML = `
    <div class="s-cover">
      <div class="s-eyebrow">翁 梓 宸</div>
      <div class="s-name">悠悠二十载</div>
      <div class="s-sub">二〇〇七 — 二〇二六</div>
    </div>
    <nav class="s-timeline">${items}</nav>
    <div class="s-footer"><div class="s-seal">印</div><p>爸爸 & 妈妈<br>永远爱你</p></div>
  `;

  // Click to scroll
  document.querySelectorAll('.s-stage').forEach(st => {
    st.addEventListener('click', () => {
      const el = document.getElementById(st.dataset.phase);
      if (el) el.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });
}

// Call after render — scroll-based active highlight
export function initSidebarSync() {
  const stages = document.querySelectorAll('.s-stage');
  const sections = document.querySelectorAll('section[id^="phase-"]');
  if (!stages.length || !sections.length) return;

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (s.getBoundingClientRect().top <= 140) current = s.id;
    });
    stages.forEach(st => {
      st.classList.toggle('active', st.dataset.phase === current);
    });
  }, {passive:true});
}
