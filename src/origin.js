// Origin: 出生故事 — 散落照片 + 日期印记
export function renderOrigin(data, photos) {
  // 取 8 张，每张微旋 + 叠放
  const spreadPhotos = (photos && photos.length) ? photos.slice(0, 6) : [];
  const angles = [-2.5, 1.8, -1.2, 2, -1.8, 0.6]; // 6 个微角度

  var photosHTML = '';
  if (spreadPhotos.length) {
    photosHTML = `<div class="origin-scatter reveal">` +
      spreadPhotos.map((p, i) => {
        const angle = angles[i] || 0;
        const zIdx = i + 1; // 越后面越大，近的盖远的
        return `<div class="oscard" style="--rot:${angle}deg;--z:${zIdx}">
          <img src="${encodeURI(p.s)}" alt="" loading="lazy">
        </div>`;
      }).join('') + `</div>`;
  }

  document.getElementById('origin').innerHTML = `
    <div class="origin-spread">
      ${photosHTML}
      <div class="origin-body reveal">
        <span class="stage-tag">${data.label||'从哪里开始'}</span>
        <div class="origin-date-big">
          <span class="odb-num">2007</span>
          <span class="odb-label">${data.dateSub||'镇江 · 六月二十日'}</span>
        </div>
        <h2 class="origin-title">诞 生</h2>
        <p class="origin-p">${data.text}</p>
      </div>
    </div>
  `;
}
