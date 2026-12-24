/* ============================================================
   FICHES DISCIPLINES — ouverture, onglets et fermeture des <dialog>
   ============================================================ */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const dialog of document.querySelectorAll('dialog.fiche')) {
    const root = document.documentElement;
    const text = dialog.querySelector('.r-modal-copy');
    const controls = [...dialog.querySelectorAll('.sommaire button')];
    const panels = [...text.querySelectorAll('.volet')];
    let trigger, anim;
    function select(index) {
      panels.forEach((panel, i) => {
        panel.hidden = i !== index;
        controls[i].setAttribute('aria-pressed', String(i === index));
      });
      text.scrollTop = 0;
    }
    controls.forEach((button, i) => button.addEventListener('click', () => select(i)));
    const close = () => {
      if (!dialog.open || dialog.classList.contains('fermeture')) return;
      if (reduced.matches || !dialog.animate) {
        finish();
        return;
      }
      const { opacity, transform } = getComputedStyle(dialog);
      anim?.cancel();
      dialog.classList.add('fermeture');
      anim = dialog.animate(
        [
          { opacity, transform },
          { opacity: 0, transform: 'translateY(14px) scale(.978)' }
        ],
        { duration: 290, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'forwards' }
      );
      const closing = anim;
      closing.finished.then(
        () => {
          if (anim === closing && dialog.open) finish();
        },
        () => {}
      );
    };
    dialog.querySelector('.r-modal-close').addEventListener('click', close);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) close();
    });
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });
    function finish() {
      dialog.close();
      cleanup();
    }
    function cleanup() {
      if (dialog.open || !trigger) return;
      anim?.cancel();
      dialog.classList.remove('fermeture');
      root.classList.remove('r-noscroll');
      trigger.focus({ preventScroll: true });
      trigger = null;
    }
    dialog.addEventListener('close', cleanup);
    for (const button of document.querySelectorAll('[data-modal="' + dialog.id + '"]')) {
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', dialog.id);
      button.addEventListener('click', () => {
        trigger = button;
        root.classList.add('r-noscroll');
        dialog.showModal();
        select(0);
        if (!reduced.matches && dialog.animate) {
          anim = dialog.animate(
            [
              { opacity: 0, transform: 'translateY(22px) scale(.966)' },
              { opacity: 1, transform: 'none' }
            ],
            { duration: 490, easing: 'cubic-bezier(.16,.76,.22,1)' }
          );
        }
      });
    }
  }
})();
