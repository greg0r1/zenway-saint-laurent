/* ============================================================
   PIED DE PAGE — entrées et mise en veille des boucles décoratives
   ============================================================ */
(() => {
  const footer = document.querySelector('.r-footer');
  if (!footer || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('present');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 }
  );
  footer
    .querySelectorAll('.pied-colonnes>*,.pied-fin,.r-socials')
    .forEach((el) => observer.observe(el));
})();

// Suspendre les boucles décoratives à distance de la fenêtre.
if ('IntersectionObserver' in window) {
  const veille = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        entry.target.classList.toggle('hors-champ', !entry.isIntersecting);
    },
    { rootMargin: '180px 0px' }
  );
  document
    .querySelectorAll('.crepuscule,.pendule,.calendrier-club,.pierres')
    .forEach((el) => veille.observe(el));
}
