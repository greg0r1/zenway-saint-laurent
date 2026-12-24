/* ============================================================
   CONFIG HELLOASSO — à adapter une seule fois ici
   1. Crée le formulaire d'adhésion sur HelloAsso.
   2. Récupère le slug de l'asso et de la campagne dans l'URL :
      https://www.helloasso.com/associations/<org>/adhesions/<campaign>
   3. Renseigne org + campaign ci-dessous, puis passe ready: true.
   Tant que ready reste à false, le CTA d'inscription affiche un repli
   téléphone/e-mail au lieu d'un lien HelloAsso non confirmé (voir #inscription).
   ============================================================ */
const HELLOASSO = {
  org: 'zenway-st-laurent-du-var', // slug de l'association
  type: 'adhesions', // "adhesions" | "evenements" | "boutiques"
  campaign: 'zenway-st-laurent-du-var', // slug de la campagne
  ready: true // → true quand les slugs sont corrects
};

(function setupHelloAsso() {
  const base = `https://www.helloasso.com/associations/${HELLOASSO.org}/${HELLOASSO.type}/${HELLOASSO.campaign}`;

  // L'inscription en ligne est déjà l'état écrit dans le HTML, pour
  // qu'aucun repli ne clignote le temps que ce script s'exécute — mais
  // on le réaffirme quand même ici : sans ça, rien ne garantirait plus
  // que le bon état s'affiche si les attributs `style` du HTML venaient
  // à changer sans que cette branche soit mise à jour en écho. Reposer
  // les mêmes valeurs que celles déjà à l'écran ne provoque aucun
  // clignotement, contrairement à un changement d'état.
  if (HELLOASSO.ready) {
    document.querySelectorAll('[data-helloasso-link]').forEach((a) => {
      a.href = base;
    });

    const onlineBtn = document.getElementById('haOnlineBtn');
    const fallbackBtn = document.getElementById('haFallbackBtn');
    const onlineNote = document.getElementById('haOnlineNote');
    const fallbackNote = document.getElementById('haFallbackNote');
    if (onlineBtn) onlineBtn.style.display = '';
    if (fallbackBtn) fallbackBtn.style.display = 'none';
    if (onlineNote) onlineNote.style.display = '';
    if (fallbackNote) fallbackNote.style.display = 'none';

    const template = document.getElementById('haDesktop');
    const phone = matchMedia(
      '(max-width: 760px), (max-height: 540px) and (orientation: landscape) and (pointer: coarse)'
    );
    const wrap = template.content.firstElementChild;
    const frame = wrap.querySelector('#haWidget');
    const note = wrap.querySelector('#haPlaceholder');
    const panel = wrap.querySelector('#haPanel');

    if (wrap && frame) {
      const toggle = wrap.querySelector('summary');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let anim,
        timer,
        expanded = false;
      function adapt() {
        if (onlineNote)
          onlineNote.textContent = phone.matches
            ? 'Le formulaire s’ouvre sur le site HelloAsso.'
            : 'Adhésion et règlement en ligne sur HelloAsso.';
        if (!phone.matches) {
          template.after(wrap);
          return;
        }
        anim?.cancel();
        clearTimeout(timer);
        frame.onload = frame.onerror = null;
        wrap.open = expanded = false;
        toggle.setAttribute('aria-expanded', 'false');
        wrap.remove();
        frame.removeAttribute('src');
        note.textContent = 'Chargement du formulaire…';
      }
      phone.addEventListener('change', adapt);
      adapt();
      function loadForm() {
        if (!wrap.open || frame.hasAttribute('src')) return;
        const fallback = () => {
          note.textContent = 'Le formulaire tarde à s’afficher ?';
        };
        timer = setTimeout(fallback, 9000);
        frame.onload = () => {
          clearTimeout(timer);
          note.textContent = 'En cas de difficulté, utilisez le lien direct.';
        };
        frame.onerror = () => {
          clearTimeout(timer);
          fallback();
        };
        frame.src = base + '/widget';
      }
      toggle.addEventListener('click', (event) => {
        event.preventDefault();
        expanded = !expanded;
        const start = wrap.open ? panel.getBoundingClientRect().height : 0;
        anim?.cancel();
        wrap.open = true;
        toggle.setAttribute('aria-expanded', String(expanded));
        panel.inert = !expanded;
        if (expanded) loadForm();
        const end = expanded ? panel.scrollHeight : 0;
        const finish = () => {
          wrap.open = expanded;
          anim = null;
        };
        if (reduced.matches || !panel.animate || start === end) {
          finish();
          return;
        }
        anim = panel.animate([{ height: start + 'px' }, { height: end + 'px' }], {
          duration: expanded ? 490 : 360,
          easing: 'cubic-bezier(.22,.72,.24,1)'
        });
        anim.onfinish = finish;
      });
      loadForm();
    }
  } else {
    // Slugs non confirmés : on retire le chemin HelloAsso plutôt que de
    // pointer le CTA vers un lien incertain, et on montre le repli
    // téléphone/e-mail à sa place.
    const onlineBtn = document.getElementById('haOnlineBtn');
    const fallbackBtn = document.getElementById('haFallbackBtn');
    const onlineNote = document.getElementById('haOnlineNote');
    const fallbackNote = document.getElementById('haFallbackNote');
    if (onlineBtn) onlineBtn.style.display = 'none';
    if (fallbackBtn) fallbackBtn.style.display = '';
    if (onlineNote) onlineNote.style.display = 'none';
    if (fallbackNote) fallbackNote.style.display = '';

    const wrap = document.getElementById('haWidgetWrap');
    if (wrap) wrap.style.display = 'none';
  }
})();

(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return;
  const observer = new IntersectionObserver(
    (entries) => {
      let step = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        observer.unobserve(el);
        el.style.setProperty('--delay', Math.min(step++, 4) * 105 + 'ms');
        el.classList.add('entree-adhesion');
      }
    },
    { rootMargin: '0px 0px 1% 0px' }
  );
  document.querySelectorAll('#tarifs .arrive').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    observer.observe(el);
    el.addEventListener('focusin', () => {
      observer.unobserve(el);
      el.classList.remove('entree-adhesion');
    });
  });
})();
