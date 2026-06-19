// Ending section
export function renderEnding(data) {
  document.getElementById('ending').innerHTML = `<div class="end">
    <div class="end-wm">${data.watermark||'廿'}</div>
    <p class="end-p reveal">${data.text}</p>
    <p class="end-parents reveal">${data.parents}</p>
    <p class="end-love reveal">${data.love}</p>
    <div class="end-seals reveal">
      <span class="end-seal">印</span>
      <span class="end-seal" style="border-color:var(--gold);color:var(--gold)">廿</span>
    </div>
  </div>`;
}
