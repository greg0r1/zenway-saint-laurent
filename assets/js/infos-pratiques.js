/* ============================================================
   INFOS PRATIQUES — adresse, parking, téléphone et e-mail, alimentés
   par /api/infos (module « Infos pratiques »). Le « Prochain
   rendez-vous » de cette même section vient d'ailleurs : voir
   assets/js/events-banner.js, qui le calcule depuis le plus proche
   événement à venir.
   ============================================================ */
(function infospratiques() {
  // Échappe aussi guillemets et apostrophe : ces valeurs finissent
  // parfois en position d'attribut, où un guillemet refermerait
  // l'attribut et permettrait d'en injecter un autre.
  function echapper(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------- Infos pratiques : /api/infos ----------
     Une fiche incomplète n'écrase pas le repli, et une valeur ne
     devient un href que si c'est bien une https. */
  const OBLIGATOIRES = ['address', 'map_url', 'parking', 'phone', 'email'];

  function urlSure(valeur) {
    return typeof valeur === 'string' && /^https:\/\/\S+$/i.test(valeur.trim());
  }

  const local = {
    infos: {
      address: '357 chemin des Iscles\n06700 Saint-Laurent-du-Var',
      map_url: 'https://maps.app.goo.gl/JW8HViTDnSEHVoqq6',
      parking: 'Stationnement gratuit sur place',
      phone: '06 66 05 66 49',
      email: 'contact@zenwaysaintlaurentduvar.fr',
      venue_name: 'Krav Maga Combat Self (KMCS)',
      venue_url: 'https://www.kravmagasaintlaurentduvar.fr/'
    }
  };
  const source =
    location.protocol === 'file:'
      ? Promise.resolve(local)
      : fetch('/api/infos')
          .then((r) => (r.ok ? r.json() : local))
          .catch(() => local);
  source
    .then((data) => {
      const infos = data && data.infos;
      if (!infos) return;

      // Le lieu d'accueil (venue_name/venue_url) est facultatif et
      // indépendant des champs obligatoires ci-dessous : une fiche sans
      // lieu renseigné laisse le repli statique du HTML affiché. Les
      // deux doivent être valides ensemble : changer le texte sans le
      // lien (ou l'inverse) afficherait un nom qui pointe vers l'ancien
      // lieu, ou un lien jamais montré.
      if (
        typeof infos.venue_name === 'string' &&
        infos.venue_name.trim() &&
        urlSure(infos.venue_url)
      ) {
        document.querySelectorAll('[data-info-link="venue"]').forEach((a) => {
          a.href = infos.venue_url.trim();
          a.textContent = infos.venue_name.trim();
        });
      }

      const complete = OBLIGATOIRES.every((c) => typeof infos[c] === 'string' && infos[c].trim());
      if (!complete) return;

      document.querySelectorAll('[data-info-link="address"]').forEach((a) => {
        if (urlSure(infos.map_url)) a.href = infos.map_url.trim();
        a.innerHTML = echapper(infos.address).replace(/\n/g, '<br>');
      });
      document.querySelectorAll('[data-info-link="phone"]').forEach((a) => {
        a.href = `tel:${infos.phone.replace(/[^\d+]/g, '')}`;
        a.textContent = infos.phone;
      });
      document.querySelectorAll('[data-info-link="email"]').forEach((a) => {
        a.href = `mailto:${infos.email}`;
        a.textContent = infos.email;
      });
      // Liens des événements : l'adresse change, le sujet reste.
      document.querySelectorAll('[data-info-mail]').forEach((a) => {
        const sujet = a.href.indexOf('?');
        a.href = `mailto:${infos.email}${sujet < 0 ? '' : a.href.slice(sujet)}`;
      });
      if (urlSure(infos.map_url))
        document.querySelectorAll('[data-info-map]').forEach((a) => {
          a.href = infos.map_url.trim();
        });
      document.querySelector('[data-info="address-line"]').textContent = infos.address
        .trim()
        .replace(/\s*\n\s*/g, ', ');
      const parking = document.querySelector('[data-info="parking"]');
      if (parking) parking.textContent = infos.parking;
    })
    .catch(() => {
      /* API indisponible : le repli statique reste affiché */
    });
})();

(() => {
  const box = document.querySelector('#vue-lieu');
  const control = box.querySelector('button');
  const map = box.querySelector('#plan-kmcs');
  control.addEventListener('click', () => {
    const show = map.hidden;
    if (show && !map.firstChild) {
      const address = document
        .querySelector('#infos [data-info-link=address]')
        .innerText.replace(/\s+/g, ' ');
      const frame = document.createElement('iframe');
      frame.title = 'Plan d’accès au KMCS, ' + address;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src =
        'https://www.google.com/maps?q=' + encodeURIComponent(address) + '&z=16&output=embed';
      map.append(frame);
    }
    map.hidden = !show;
    control.setAttribute('aria-expanded', String(show));
    control.firstChild.nodeValue = show ? 'Fermer la carte ' : 'Voir le plan interactif ';
  });
})();
