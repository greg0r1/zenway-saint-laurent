/* ============================================================
   MOBILE — commandes du carrousel d'extraits, balayage des photos
   ============================================================ */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1366px)');
  const up = document.querySelector('#haut-page');
  let idle;
  addEventListener(
    'scroll',
    () => {
      if (!mobile.matches || up.matches(':focus-visible')) return;
      up.classList.add('en-mouvement');
      clearTimeout(idle);
      idle = setTimeout(() => up.classList.remove('en-mouvement'), 420);
    },
    { passive: true }
  );
  const strip = document.querySelector('.extraits');
  const cards = [...strip.children];
  const controls = document.createElement('div');
  controls.className = 'commandes-films';
  controls.innerHTML =
    '<button type="button" aria-label="Extrait précédent">←</button><span></span><button type="button" aria-label="Extrait suivant">→</button>';
  strip.after(controls);
  const [prev, next] = controls.querySelectorAll('button');
  function sync() {
    const x = strip.scrollLeft,
      max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = x < 2;
    next.disabled = x >= max - 2;
    const shown = cards.filter((card) => {
      const r = card.getBoundingClientRect(),
        box = strip.getBoundingClientRect();
      return r.left >= box.left - 2 && r.right <= box.right + 2;
    });
    if (shown.length)
      controls.querySelector('span').textContent =
        cards.indexOf(shown[0]) +
        1 +
        (shown.length > 1 ? ' – ' + (cards.indexOf(shown.at(-1)) + 1) : '') +
        ' / ' +
        cards.length;
  }
  function shift(direction) {
    strip.scrollBy({
      left: direction * (cards[1].offsetLeft - cards[0].offsetLeft),
      behavior: reduce.matches ? 'instant' : 'smooth'
    });
  }
  prev.onclick = () => shift(-1);
  next.onclick = () => shift(1);
  strip.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(strip);
  sync();
  const photo = document.querySelector('#grand-cours img');
  let start;
  photo.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true }
  );
  photo.addEventListener('touchend', (e) => {
    if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
    const dx = e.changedTouches[0].clientX - start.clientX,
      dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.6))
      document.querySelectorAll('#grand-cours .parcourir button')[dx < 0 ? 1 : 0].click();
  });
})();
