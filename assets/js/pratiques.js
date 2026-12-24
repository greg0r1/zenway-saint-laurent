/* ============================================================
   PRATIQUES — entrée des médaillons
   ============================================================ */
(() => {
  const section = document.querySelector('#pratiques');
  const list = section.querySelector('.r-medaillons');
  if (!('IntersectionObserver' in window)) return;
  const items = list.querySelectorAll('.r-med');
  const reveal = (el) => {
    el.classList.add('visible');
    list.classList.add('started');
    observer.unobserve(el);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
  );
  items.forEach((item) => {
    observer.observe(item);
    item.addEventListener('focusin', () => reveal(item), { once: true });
  });
  list.classList.add('progressive');
})();
