/* ============================================================
   AGENDA — page du calendrier qui se tourne
   ============================================================ */
(() => {
  const calendar = document.querySelector('.calendrier-club');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const sheet = calendar.querySelector('.page-mobile');
  const clip = calendar.querySelector('#agenda-pli path');
  const back = sheet.querySelector('.revers'),
    shadow = sheet.querySelector('.ombre-pli');
  let running = false;
  function turn() {
    if (still.matches || running) return;
    running = true;
    const start = performance.now();
    function draw(now) {
      const t = Math.max(0, (now - start) / 1250);
      if (t >= 1 || still.matches) {
        sheet.setAttribute('opacity', 0);
        running = false;
        return;
      }
      // Le coin droit se lève en premier. Le pli rejoint ensuite les anneaux.
      const p = t * t * (3 - 2 * t),
        curve = Math.sin(Math.PI * p);
      const y = 253 - 238 * p,
        left = y + 15 * curve,
        right = y - 16 * curve;
      const edge = 'M0 ' + left + ' Q153 ' + (y + 18 * curve) + ' 302 ' + right;
      clip.setAttribute('d', edge + ' V0 H0Z');
      const h = Math.min(253 - y, 94) * Math.min(1, (1 - p) * 3);
      const fold =
        edge +
        ' L302 ' +
        (right - h * 1.12) +
        ' Q148 ' +
        (y - h - 25 * curve) +
        ' 0 ' +
        (left - h * 0.8) +
        ' Z';
      back.setAttribute('d', fold);
      shadow.setAttribute('d', fold);
      sheet.setAttribute('opacity', Math.min(1, t * 10, (1 - t) * 6));
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  calendar.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'touch') turn();
  });
  calendar.addEventListener('click', turn);
})();
