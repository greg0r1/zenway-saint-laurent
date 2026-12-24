/* ============================================================
   PAYSAGE, SCÈNE — horloge commune, défilement, mise en veille
   ============================================================ */
// Une horloge commune, indépendante de la durée du lever.
(() => {
  let active = false,
    inView = true,
    loaded = false,
    frame = 0,
    dawn = true,
    settled = false,
    measured = '';
  // Horloge sans élément : elle n'oblige le navigateur à recalculer aucun style.
  const clock = new Animation(new KeyframeEffect(null, null, { duration: Infinity }));
  let lastWater = -1,
    height = 1,
    start = 0,
    progress = 0,
    target = 0,
    refresh = true,
    lastTime = -1;
  const mobile = matchMedia('(max-width:760px)');
  const passage = opening.querySelector('.passage');
  const native =
    CSS.supports('animation-timeline:view()') && CSS.supports('animation-range:exit 0% exit 100%');

  function scrollTarget() {
    if (!active) return;
    target = calm.matches ? 0 : Math.min(1, Math.max(0, (scrollY - start) / height));
  }
  function move() {
    if (native) return;
    const phase = Math.min(1, progress / 0.9);
    passage.style.setProperty('--passage', (phase * phase * (3 - 2 * phase)).toFixed(4));
    const distance = height * progress * (1 - 0.45 * progress);
    sun.style.setProperty('--shift', distance * (mobile.matches ? 0.22 : 0.14) + 'px');
    ridges.forEach((layer, i) => {
      const y = distance * speeds[i] * (mobile.matches ? 0.72 : 1);
      const scale = 1 + progress * (i + 1) * 0.014;
      layer.style.transform = progress
        ? 'translate3d(0,' + y + 'px,0) scaleX(' + scale + ')'
        : 'none';
    });
  }
  function tick() {
    frame = 0;
    if (!active) return;
    const elapsed = calm.matches ? aube.FIN : clock.currentTime || 0;
    const t = calm.matches ? 6.1 : (elapsed / 1000) % 120;
    const moving = progress !== target;
    if (moving || refresh) {
      progress = target;
      move();
    }
    if (refresh) {
      oiseaux.resize();
      eau.reflect();
    }
    if (dawn && elapsed >= aube.FIN) {
      dawn = false;
      aube.stop();
      aube.follow(aube.FIN);
    }
    // Le recul des plans s'active en haut de page seulement, où il vaut zéro :
    // l'activer en cours de défilement ferait sauter le décor.
    if (!dawn && !settled && !target) {
      settled = true;
      opening.classList.add('jour');
    }
    if (refresh || t < 31 || lastTime < 31) oiseaux.fly(t);
    // Les reflets restent synchronisés sur le temps du soleil, y compris à la reprise.
    if (refresh || t < lastWater || t - lastWater >= 0.031) {
      if (dawn) aube.follow(elapsed);
      eau.draw(t, progress);
      lastWater = t;
    }
    lastTime = t;
    refresh = false;
    if (!calm.matches) frame = requestAnimationFrame(tick);
  }
  function resume() {
    active = loaded && inView && !document.hidden;
    opening.classList.toggle('rest', !active);
    if (frame) cancelAnimationFrame(frame);
    if (!active) {
      clock.pause();
      aube.pause();
      return;
    }
    height = opening.offsetHeight;
    start = opening.getBoundingClientRect().top + scrollY;
    const size = opening.offsetWidth + 'x' + height;
    if (size !== measured) {
      measured = size;
      ridges.forEach((layer, i) =>
        layer.style.setProperty(
          '--recul',
          height * speeds[i] * 0.48 * (mobile.matches ? 0.72 : 1) + 'px'
        )
      );
      sun.style.setProperty('--recul', height * (mobile.matches ? 0.052 : 0.077) + 'px');
      aube.measure();
      if (dawn && !calm.matches) aube.start(clock.currentTime || 0);
    }
    if (calm.matches) {
      dawn = false;
      aube.stop();
      aube.follow(aube.FIN);
    }
    clock.play();
    aube.resume();
    scrollTarget();
    progress = target;
    refresh = true;
    frame = requestAnimationFrame(tick);
  }
  addEventListener('scroll', scrollTarget, { passive: true });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    resume();
  }).observe(opening);
  new ResizeObserver(resume).observe(opening);
  document.addEventListener('visibilitychange', resume);
  calm.addEventListener('change', resume);
  // Une image qui tarde trop ne doit pas laisser la scène vide.
  const patience = new Promise((done) => setTimeout(done, 5000));
  const images = [...ridges, portrait.querySelector('img')];
  Promise.race([Promise.all(images.map((img) => img.decode().catch(() => {}))), patience]).then(
    () => {
      loaded = true;
      resume();
      opening.classList.add('ready');
    }
  );
})();
