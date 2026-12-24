/* ============================================================
   PAYSAGE, SOCLE — références partagées par les fichiers paysage-*.js
   ============================================================ */
const opening = document.querySelector('.opening');
const sun = opening.querySelector('.sun');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ridges = opening.querySelectorAll('.mountains img');
const speeds = [0.134, 0.111, 0.088, 0.065, 0.042, 0.019, 0];
