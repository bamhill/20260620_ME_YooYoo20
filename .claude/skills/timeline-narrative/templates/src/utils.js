// Shared utilities
export const PHASE_IDS = ['phase-0','phase-1','phase-2','phase-3','phase-4'];
export const PHASE_DOTS = ['var(--seal)','var(--gold)','var(--mid)','var(--dark)','var(--pine)'];

export function throttle(fn, ms) {
  let ticking = false;
  return function(...args) {
    if (!ticking) {
      requestAnimationFrame(() => { fn.apply(this, args); ticking = false; });
      ticking = true;
    }
  };
}

export function escHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
}

// Event type → color mapping
export const TYPE_INFO = {
  '成长': {bg:'#B85D3A', label:'成长'},
  '生活': {bg:'#AD834E', label:'生活'},
  '好友': {bg:'#947A48', label:'好友'},
  '学习': {bg:'#486654', label:'学习'},
  '文体': {bg:'#675448', label:'文体'},
};
export function typeColor(t) { return (TYPE_INFO[t] || {bg:'#8C7A65'}).bg; }
