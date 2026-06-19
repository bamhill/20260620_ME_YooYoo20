// Photo lightbox with keyboard nav
let currentPhotos = [];
let currentIndex = 0;

export function initLightbox() {
  const lb = document.getElementById('lightbox');
  const img = lb.querySelector('.lightbox-img');
  const cap = lb.querySelector('.lightbox-caption');
  const close = lb.querySelector('.lightbox-close');
  const prev = lb.querySelector('.lightbox-prev');
  const next = lb.querySelector('.lightbox-next');

  document.addEventListener('click', e => {
    const pi = e.target.closest('.pi');
    if (!pi) return;
    const src = pi.querySelector('img')?.src;
    if (!src) return;
    const caption = pi.querySelector('.cap')?.textContent || '';
    const all = [...document.querySelectorAll('.pi img')];
    currentPhotos = all.map(el => ({src: el.src, cap: el.closest('.pi')?.querySelector('.cap')?.textContent||''}));
    currentIndex = all.indexOf(pi.querySelector('img'));
    show();
  });

  function show() {
    const p = currentPhotos[currentIndex];
    if (!p) return;
    img.src = p.src;
    cap.textContent = p.cap;
    lb.classList.remove('hidden');
    prev.style.display = currentIndex > 0 ? '' : 'none';
    next.style.display = currentIndex < currentPhotos.length-1 ? '' : 'none';
  }

  close.addEventListener('click', () => lb.classList.add('hidden'));
  prev.addEventListener('click', () => { if (currentIndex>0){currentIndex--;show();} });
  next.addEventListener('click', () => { if (currentIndex<currentPhotos.length-1){currentIndex++;show();} });
  lb.addEventListener('click', e => { if (e.target===lb) lb.classList.add('hidden'); });

  document.addEventListener('keydown', e => {
    if (lb.classList.contains('hidden')) return;
    if (e.key==='Escape') lb.classList.add('hidden');
    if (e.key==='ArrowLeft' && currentIndex>0) { currentIndex--;show(); }
    if (e.key==='ArrowRight' && currentIndex<currentPhotos.length-1) { currentIndex++;show(); }
  });
}
