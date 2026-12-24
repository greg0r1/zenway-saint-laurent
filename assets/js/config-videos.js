/* ============================================================
   VIDÉOS — extraits du cours (assets/video/), lecteur YouTube à la
   demande, dernières publications lues par /api/youtube
   ============================================================ */
(() => {
  const cards = [...document.querySelectorAll('.extrait')],
    box = document.querySelector('#cinema');
  const video = box.querySelector('video'),
    [close, prev, next] = box.querySelectorAll('button');
  let at = 0,
    from;
  function play(i) {
    at = (i + cards.length) % cards.length;
    const card = cards[at];
    box.classList.toggle(
      'large',
      card.querySelector('img').naturalWidth > card.querySelector('img').naturalHeight
    );
    box.querySelector('h3').textContent = card.querySelector('.nom-film').textContent;
    box.querySelector('.suite-film span').textContent = at + 1 + ' / ' + cards.length;
    video.poster = card.querySelector('img').src;
    video.src = card.href;
    video.play().catch(() => {});
  }
  cards.forEach((card, i) => {
    card.setAttribute('aria-haspopup', 'dialog');
    card.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      from = card;
      box.showModal();
      document.documentElement.classList.add('r-noscroll');
      play(i);
    };
  });
  close.onclick = () => box.close();
  prev.onclick = () => play(at - 1);
  next.onclick = () => play(at + 1);
  box.onclick = (e) => {
    if (e.target === box) box.close();
  };
  box.onclose = () => {
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    document.documentElement.classList.remove('r-noscroll');
    from.focus({ preventScroll: true });
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('apparu');
          observer.unobserve(e.target);
        }
      })
    );
    cards.forEach((card) => observer.observe(card));
  }
})();

(() => {
  const marks = document.querySelectorAll(
    '.club-label,#pratiques .r-title,.saison>span,#titre-films,.semaine header>span,.infos-titre img,.remonter'
  );
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('motif-visible');
          observer.unobserve(e.target);
        }
      })
    );
    marks.forEach((el) => observer.observe(el));
  }
  const box = document.querySelector('#projection');
  // YouTube nécessite une origine HTTP pour identifier le lecteur intégré.
  function bind(link) {
    const img = link.querySelector('img');
    if (img) {
      const fallback = () => {
        img.src =
          link.dataset.yt === 'uyPcyOOSsXg'
            ? 'assets/img/club/baton.webp'
            : 'assets/img/club/seance-9-800.webp';
      };
      img.addEventListener('error', fallback, { once: true });
      if (img.complete && !img.naturalWidth) fallback();
    }
    if (!/^https?:$/.test(location.protocol)) return;
    link.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const player = document.createElement('iframe');
      player.title = link.textContent.trim();
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      const target =
        link.dataset.yt === 'playlist'
          ? 'videoseries?list=UUVfCJOeVDTyoWbw3b1pH1aQ&'
          : link.dataset.yt + '?';
      player.src = 'https://www.youtube-nocookie.com/embed/' + target + 'autoplay=1&rel=0';
      box.querySelector('a').href = link.href;
      box.append(player);
      box.showModal();
      document.documentElement.classList.add('r-noscroll');
    };
  }
  document.querySelectorAll('[data-yt]').forEach(bind);
  async function update() {
    const response = await fetch('/api/youtube');
    if (!response.ok) return;
    const items = await response.json();
    if (!Array.isArray(items) || !items.length) return;
    const list = document.querySelector('#publications');
    const links = items.slice(0, 3).map(({ id, title }) => {
      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) throw Error();
      const existing = list.querySelector('[data-yt="' + id + '"]');
      if (existing) return existing;
      const link = document.createElement('a');
      link.href = 'https://www.youtube.com/watch?v=' + id;
      link.dataset.yt = id;
      link.target = '_blank';
      link.rel = 'noopener';
      const img = new Image(),
        label = document.createElement('span'),
        tag = document.createElement('small');
      img.alt = '';
      img.loading = 'lazy';
      img.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
      tag.textContent = 'YouTube';
      label.append(tag, title);
      link.append(img, label);
      bind(link);
      return link;
    });
    if (!list.matches(':focus-within')) list.replaceChildren(...links);
  }
  if (/^https?:$/.test(location.protocol)) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            update().catch(() => {});
          }
        },
        { rootMargin: '700px 0px' }
      );
      observer.observe(document.querySelector('#videos'));
    } else update().catch(() => {});
  }
  box.querySelector('button').onclick = () => box.close();
  box.onclick = (e) => {
    if (e.target === box) box.close();
  };
  box.onclose = () => {
    box.querySelector('iframe')?.remove();
    document.documentElement.classList.remove('r-noscroll');
  };
})();
