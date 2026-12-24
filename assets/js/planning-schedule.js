/* ============================================================
   PLANNING — séances lues par /api/planning/public et horloge.
   Les créneaux écrits dans index.html servent de repli.
   ============================================================ */
(() => {
  const section = document.querySelector('#planning');
  const list = section.querySelector('#planningListe');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const template = list.firstElementChild.cloneNode(true);
  const local = Array.from(list.children);
  function prepare(item) {
    const button = item.querySelector('button');
    const panel = item.querySelector('div');
    if (!button || !panel) return;
    const label = panel.firstChild.textContent;
    const address = panel.lastChild.textContent;
    panel.replaceChildren();
    const inner = document.createElement('div');
    const text = document.createElement('p');
    text.textContent = label;
    const link = document.createElement('a');
    link.textContent = 'Itinéraire vers le cours ↗';
    link.target = '_blank';
    link.rel = 'noopener';
    const place = document.createTextNode('');
    // Refait à chaque ouverture : l'adresse du club peut arriver après les créneaux.
    function locate() {
      const club = section.querySelector('.adresse');
      const line = club.querySelector('[data-info="address-line"]').textContent.trim();
      place.data = address.trim() || line;
      link.href = place.data.includes(line.split(',')[0])
        ? club.href
        : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place.data);
    }
    locate();
    inner.append(text, place, document.createElement('br'), link);
    panel.append(inner);
    panel.className = 'precisions';
    panel.hidden = false;
    panel.inert = true;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      if (open) locate();
      button.setAttribute('aria-expanded', String(open));
      panel.inert = !open;
      item.classList.toggle('ouvert', open);
    });
  }
  function reveal() {
    if (calm.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      let delay = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.style.setProperty('--attente', delay + 'ms');
        entry.target.classList.add('entree-seance');
        observer.unobserve(entry.target);
        delay += 105;
      }
    });
    section
      .querySelectorAll('figure,header,li,.suite-seances')
      .forEach((el) => observer.observe(el));
  }
  local.forEach((item) => prepare(item));
  reveal();
  if (location.protocol === 'file:') return;
  fetch('/api/planning/public')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (
        !Array.isArray(data?.slots) ||
        list.contains(document.activeElement) ||
        list.querySelector('.ouvert')
      )
        return;
      const rows = data.slots.map((slot, i) => {
        const row = template.cloneNode(true);
        row.querySelector('span').textContent = slot.day;
        row.querySelector('strong').textContent = slot.time;
        row.querySelector('p').textContent = slot.note || '';
        row
          .querySelector('use')
          .setAttribute('href', parseInt(slot.time, 10) < 12 ? '#matin' : '#soir');
        const panel = row.querySelector('div');
        panel.id = 'lieu-' + i;
        row.querySelector('button').setAttribute('aria-controls', panel.id);
        panel.replaceChildren(
          document.createTextNode(slot.label || 'Zenway'),
          document.createElement('br'),
          document.createTextNode(slot.place || '')
        );
        prepare(row);
        return row;
      });
      if (!rows.length) {
        const empty = document.createElement('li');
        empty.textContent = 'Les prochains horaires seront annoncés ici.';
        rows.push(empty);
      }
      list.replaceChildren(...rows);
      reveal();
    })
    .catch(() => {
      /* Les créneaux intégrés restent disponibles hors ligne. */
    });
})();

(() => {
  const dial = document.querySelector('#planning .cadran');
  const list = document.querySelector('#planningListe');
  const caption = dial.querySelector('.heure-lue');
  let slots = [],
    current = 0;
  function display(i) {
    const slot = slots[i];
    if (!slot) return;
    current = i;
    dial.style.setProperty('--heures', (slot.h % 12) * 30 + slot.m / 2 + 'deg');
    dial.style.setProperty('--minutes', slot.m * 6 + 'deg');
    dial.classList.toggle('diurne', slot.h < 12);
    caption.textContent =
      slot.day + ' · ' + slot.h + ' h' + (slot.m ? ' ' + String(slot.m).padStart(2, '0') : '');
  }
  function refresh() {
    slots = [];
    for (const row of list.querySelectorAll('.horaire')) {
      const match = row.querySelector('strong').textContent.match(/(\d{1,2})\s*[h:]\s*(\d{2})?/i);
      if (match)
        slots.push({
          row,
          day: row.querySelector('span').textContent,
          h: +match[1],
          m: +match[2] || 0
        });
    }
    dial.disabled = slots.length < 2;
    dial.hidden = !slots.length;
    display(0);
  }
  function select(e) {
    const index = slots.findIndex((s) => s.row.contains(e.target));
    if (index >= 0) display(index);
  }
  for (const type of ['pointerover', 'focusin', 'click']) list.addEventListener(type, select);
  dial.addEventListener('click', () => display((current + 1) % slots.length));
  new MutationObserver(refresh).observe(list, { childList: true });
  refresh();
})();
