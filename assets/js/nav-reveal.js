/* ============================================================
   NAV / RÉVÉLATION — état de la barre, repère de section, tiroir mobile
   ============================================================ */
(function navreveal() {
  document.documentElement.classList.add('js');
  const nav = document.querySelector('#nav');
  const links = nav.querySelector('#navLinks');
  const button = nav.querySelector('#burger');
  const items = Array.from(links.querySelectorAll('a'));
  const sections = items.map((item) => document.querySelector(item.hash));
  const compact = matchMedia('(max-width:1080px)');
  const marker = nav.querySelector('.repere-nav');
  const page = [...document.querySelectorAll('main,footer,#haut-page,#eventBanner')];
  let current,
    hover,
    frame = 0;
  function place() {
    const target =
      hover ||
      items.find((item) => item === document.activeElement && item.matches(':focus-visible')) ||
      current;
    if (!target || compact.matches) {
      marker.style.opacity = 0;
      return;
    }
    marker.style.width = target.offsetWidth + 'px';
    marker.style.transform = 'translateX(' + target.offsetLeft + 'px)';
    marker.style.opacity = 1;
  }
  function update() {
    frame = 0;
    const line = Math.max(100, Math.min(innerHeight * 0.3, 260));
    let index = -1;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= line) index = i;
    });
    nav.classList.toggle('is-scrolled', scrollY > 42);
    if (current !== items[index]) {
      current?.removeAttribute('aria-current');
      current = items[index];
      current?.setAttribute('aria-current', 'location');
      place();
    }
  }
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  new ResizeObserver(() => {
    place();
    queue();
  }).observe(links);
  document.fonts.ready.then(place);
  items.forEach((item, i) => {
    item.parentElement.style.setProperty('--ordre', i);
    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        hover = item;
        place();
      }
    });
  });
  links.addEventListener('pointerleave', () => {
    hover = null;
    place();
  });
  links.addEventListener('focusin', place);
  links.addEventListener('focusout', () => requestAnimationFrame(place));
  function toggle(open) {
    if (open === links.classList.contains('is-open')) return;
    if (open) links.scrollTop = 0;
    nav.classList.toggle('deplie', open);
    links.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.documentElement.classList.toggle('r-noscroll', open);
    page.forEach((el) => (el.inert = open));
    links.inert = compact.matches && !open;
    hover = null;
    if (open) items[0].focus({ preventScroll: true });
  }
  links.inert = compact.matches;
  button.addEventListener('click', () => toggle(!links.classList.contains('is-open')));
  nav.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || !links.classList.contains('is-open')) return;
    toggle(false);
    const section = document.querySelector(a.hash);
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!links.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      toggle(false);
      button.focus({ preventScroll: true });
    }
    if (e.key === 'Tab') {
      const first = nav.querySelector('.r-brand');
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        button.focus();
      } else if (!e.shiftKey && document.activeElement === button) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  compact.addEventListener('change', () => {
    toggle(false);
    links.inert = compact.matches;
    place();
  });
  update();
  /* ---------- Révélation au défilement ----------
     Un seul mouvement pour toute la page. Sans IntersectionObserver
     ou en mouvement réduit, tout reste simplement visible. */
  const aReveler = document.querySelectorAll('.r-reveal');
  if (
    !(
      CSS.supports('animation-timeline:view()') &&
      CSS.supports('animation-range:cover 0px cover 120px')
    ) &&
    aReveler.length &&
    'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const obs = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((entree, i) => {
          if (!entree.isIntersecting) return;
          entree.target.style.transitionDelay = `${Math.min(i, 4) * 90}ms`;
          entree.target.classList.add('is-in');
          obs.unobserve(entree.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );
    aReveler.forEach((el) => obs.observe(el));
  } else {
    aReveler.forEach((el) => el.classList.add('is-in'));
  }
})();
