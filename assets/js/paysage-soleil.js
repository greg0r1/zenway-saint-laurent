/* ============================================================
   PAYSAGE, SOLEIL — texture du disque
   ============================================================ */
// Lavis doré projeté sur un hémisphère, avec un bord irrégulier.
// Ce fichier joue deux rôles : script de la page, et worker qui calcule la
// texture hors du fil de rendu. Un vrai fichier plutôt qu'un worker `blob:`,
// que la politique de sécurité (vercel.json) refuse.
(() => {
  function paint(n) {
    const image = new ImageData(n, n);
    const { sin, sqrt, atan2, max, min } = Math;
    let seed = 73;
    const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296 - 0.5;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = (i - 400) / 395,
          y = (j - 400) / 395;
        const r = sqrt(x * x + y * y);
        if (r > 1.012) continue;
        const a = atan2(y, x);
        const edge = 1 + 0.002 * sin(a * 13) + 0.0012 * sin(a * 57) + 0.004 * random();
        const z = sqrt(max(0, 1 - r * r));
        const k = 4 * (j * n + i);
        const wash = 0.46 * (y + 1) + 0.09 * z + 0.01 * sin(y * 33 + x * 2);
        const grain = random() * 13 + random() * 5;
        image.data[k] = 211 + wash * 51 + grain;
        image.data[k + 1] = 166 + wash * 72 + grain;
        image.data[k + 2] = 53 + wash * 115 + grain;
        image.data[k + 3] = 255 * min(1, max(0, (edge - r) * 290));
      }
    return image;
  }

  if (typeof document === 'undefined') {
    self.onmessage = (e) => {
      const im = paint(e.data);
      self.postMessage(im, [im.data.buffer]);
    };
    return;
  }

  const globe = document.querySelector('.ambre canvas');
  const g = globe.getContext('2d');
  if (!g) return;
  const size = (globe.width = globe.height = 800);
  // Même texture à pleine résolution, calculée hors du fil de rendu.
  const fallback = () => g.putImageData(paint(size), 0, 0);
  if (!window.Worker) {
    fallback();
    return;
  }
  let worker;
  try {
    worker = new Worker('assets/js/paysage-soleil.js');
    worker.onmessage = (e) => {
      g.putImageData(e.data, 0, 0);
      worker.terminate();
    };
    worker.onerror = () => {
      worker.terminate();
      fallback();
    };
    worker.postMessage(size);
  } catch {
    fallback();
  }
})();
