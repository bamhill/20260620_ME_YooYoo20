// 悠悠的话 — 手写便签纸风格
export function renderQuotes(data) {
  if (!data || !data.length) {
    document.getElementById('quotes').style.display = 'none';
    return;
  }
  document.getElementById('quotes').innerHTML = `<div class="sec" style="--dot:var(--mid)">
    <div class="sec-hd reveal">悠悠的话</div>
    <p class="qt-intro reveal">你说过的话，妈妈都记下来了。</p>
    <div class="qt-wall">
      ${data.map(q => `<div class="qt-note reveal">
        <div class="qt-date">${q.date}</div>
        <div class="qt-txt">${q.text}</div>
      </div>`).join('')}
    </div>
  </div>`;
}
