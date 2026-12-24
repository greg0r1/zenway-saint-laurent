/* ============================================================
   CLUB — chargement des photos, visionneuse, retour en haut de page
   ============================================================ */
(() => {
  const up = document.querySelector('#haut-page');
  const top = document.querySelector('#accueil');
  const bottom = document.querySelector('.remonter');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pictures = [...document.querySelectorAll('.agrandir-cours')];
  const dialog = document.querySelector('#grand-cours');
  // Le cadre des photos garde ses dimensions avant le décodage.
  const deferred = document.querySelectorAll('img[data-photo]');
  function requestPhoto(img) {
    if (!img.dataset.photo) return;
    img.loading = 'eager';
    img.src = img.dataset.photo;
    delete img.dataset.photo;
  }
  if ('IntersectionObserver' in window) {
    const preload = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            requestPhoto(entry.target);
            preload.unobserve(entry.target);
          }
      },
      { rootMargin: '96px 0px' }
    );
    deferred.forEach((img) => preload.observe(img));
  } else deferred.forEach(requestPhoto);
  let frame = 0;
  function refresh() {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const hide =
      scrollY < Math.min(450, innerHeight * 0.55) ||
      bottom.getBoundingClientRect().top < innerHeight - 8;
    up.hidden = hide;
    if (!hide)
      up.style.setProperty(
        '--reste',
        Math.max(0, 100 - (100 * scrollY) / Math.max(1, max)).toFixed(2)
      );
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  addEventListener(
    'scroll',
    () => {
      if (scrollY < 1) up.hidden = true;
      else queue();
    },
    { passive: true }
  );
  addEventListener('resize', queue);
  addEventListener('hashchange', refresh);
  addEventListener('scrollend', refresh);
  new ResizeObserver(queue).observe(document.body);
  refresh();
  for (const a of [up, bottom])
    a.addEventListener('click', () => top.focus({ preventScroll: true }));
  let current = 0,
    opener;
  const full = dialog.querySelector('img');
  function show(index) {
    current = (index + pictures.length) % pictures.length;
    const photo = pictures[current].querySelector('img');
    requestPhoto(photo);
    full.src = photo.dataset.grande || photo.src;
    full.alt = photo.alt;
    dialog.querySelector('.parcourir span').textContent = current + 1 + ' / ' + pictures.length;
    if (!reduce.matches) full.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 280 });
  }
  pictures.forEach(
    (button, i) =>
      (button.onclick = () => {
        opener = button;
        show(i);
        dialog.showModal();
        document.documentElement.classList.add('r-noscroll');
      })
  );
  const [close, prev, next] = dialog.querySelectorAll('button');
  close.onclick = () => dialog.close();
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  dialog.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') prev.click();
    if (e.key === 'ArrowRight') next.click();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  dialog.onclose = () => {
    document.documentElement.classList.remove('r-noscroll');
    opener?.focus({ preventScroll: true });
  };
})();
