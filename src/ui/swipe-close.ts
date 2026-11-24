// Téléphone : glisser vers le bas pour fermer une fiche ou le plan (prototype l. 294–301).
export function sheetSwipe(el: HTMLElement, onClose: () => void): void {
  let y0 = 0, dy = 0, on = false, x0 = 0;
  el.addEventListener('touchstart', e => {
    if (!document.body.classList.contains('mob')) return;
    const t = e.touches[0]; y0 = t.clientY; x0 = t.clientX; dy = 0; on = el.scrollTop <= 0;
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!on) return;
    const t = e.touches[0]; dy = t.clientY - y0;
    if (dy < 0 || Math.abs(t.clientX - x0) > Math.abs(dy)) { if (dy < -6) on = false; el.style.transform = ''; return; }
    if (e.cancelable) e.preventDefault();
    el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const end = () => { if (!on) return; on = false; el.style.transition = ''; el.style.transform = ''; if (dy > 90) onClose(); };
  el.addEventListener('touchend', end);
  el.addEventListener('touchcancel', end);
}
