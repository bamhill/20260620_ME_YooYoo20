// Hero section — 金石气韵：大字 + 印章 + 墨色层次
export function renderHero(data) {
  // 红底白字篆刻印章
  const sealHTML = `
    <div class="hero-seal" aria-hidden="true">
      <svg viewBox="0 0 120 84" width="96" height="67">
        <defs>
          <filter id="hseal-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" result="n"/>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
        <rect x="6" y="4" width="108" height="76" rx="3" fill="var(--seal)" opacity=".94" filter="url(#hseal-rough)"/>
        <rect x="14" y="10" width="92" height="64" rx="1" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1" filter="url(#hseal-rough)"/>
        <text x="60" y="38" text-anchor="middle" fill="#fff" font-size="20" font-family="STKaiti,KaiTi,楷体,serif" font-weight="bold" letter-spacing="6" opacity=".95">翁梓宸</text>
        <text x="60" y="60" text-anchor="middle" fill="#fff" font-size="12" font-family="STKaiti,KaiTi,楷体,serif" letter-spacing="3" opacity=".82">廿岁</text>
      </svg>
    </div>`;

  document.getElementById('hero').innerHTML = `
    <div class="hero-wm">廿</div>
    <div class="hero-content">
      <div class="hero-eyebrow">${data.eyebrow || '翁 梓 宸'}</div>
      <div class="hero-ornament" aria-hidden="true"></div>
      <h1 class="hero-h1">
        <span class="yo">廿载</span><span class="age">光</span><span class="tail">影</span>
      </h1>
      <div class="hero-bar"></div>
      <div class="hero-sub">${data.subtitle}</div>
      <div class="hero-yr">${data.years}</div>
      ${sealHTML}
    </div>
    <div class="hero-scroll"><div class="hero-arrow"></div></div>
  `;
}
