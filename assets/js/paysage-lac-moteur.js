/* ============================================================
   LAC, MOTEUR DE RENDU — ondulations et reflets
   Chargé deux fois : comme script de la page (repli sans worker) et
   comme worker par paysage-lac.js. Un vrai fichier plutôt qu'un worker
   `blob:`, que la politique de sécurité (vercel.json) refuse.
   ============================================================ */
const moteurLac = (() => {
  // Même phase et même profondeur que la ligne correspondante du lac.
  function wave(v, y, t) {
    return (
      Math.sin(v * 49 + t * 1.35) + 0.55 * Math.cos(v * 93 - t * 0.92) + 0.25 * Math.sin(y * 2 + t)
    );
  }
  function renderer(surface) {
    const ctx = surface.getContext('2d', { alpha: false });
    const { sin, cos } = Math;
    let layers, w, h, light, glow, mirror, brush, wash, last;
    function reflect(source, x, size) {
      layers?.forEach((layer) => layer.close?.());
      layers = source;
      w = surface.width = size[0];
      h = surface.height = size[1];
      mirror =
        typeof OffscreenCanvas === 'function'
          ? new OffscreenCanvas(w, h)
          : document.createElement('canvas');
      mirror.width = w;
      mirror.height = h;
      brush = mirror.getContext('2d');
      wash = brush.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#e7e5cd');
      wash.addColorStop(1, '#acc4b6');
      last = null;
      light = x;
      glow = ctx.createLinearGradient(light - w * 0.21, 0, light + w * 0.21, 0);
      for (const [offset, a] of [
        [0, 0],
        [0.28, 0.13],
        [0.45, 0.49],
        [0.5, 0.76],
        [0.55, 0.49],
        [0.72, 0.13],
        [1, 0]
      ])
        glow.addColorStop(offset, 'rgba(255,215,132,' + a + ')');
    }
    function draw(t, sunlit, progress, positions) {
      if (!w || !h) return;
      if (last !== progress) {
        last = progress;
        brush.globalAlpha = 1;
        brush.fillStyle = wash;
        brush.fillRect(0, 0, w, h);
        brush.globalAlpha = 0.72;
        layers.forEach((layer, i) => {
          const [left, top, width, height] = positions[i];
          brush.drawImage(layer, left, top, width, height);
        });
      }
      for (let y = 0; y < h; y++) {
        const v = y / h;
        const ripple = wave(v, y, t);
        const shift = (0.15 + v) * ripple * v;
        const sy = Math.max(0, Math.min(h - 1, y + shift * h * 0.035));
        ctx.drawImage(mirror, 0, sy, w, 1, 0, y, w, 1);
      }
      ctx.globalAlpha = sunlit;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 165; i++) {
        const v = (i * 0.618034) % 1;
        const phase = t * (0.55 + v) + i * 17;
        const x = w * (((i * 0.75487766) % 1) + 0.012 * sin(phase));
        const shine = sunlit * Math.exp(-((x - light) ** 2) / (0.006 * w * w));
        ctx.globalAlpha = (0.28 + 0.65 * shine) * (0.56 + 0.44 * sin(phase * 1.7));
        ctx.fillStyle = i % 6 === 0 ? '#557d71' : shine > 0.3 ? '#fff5cd' : '#fffdf1';
        const length = w * (0.005 + 0.021 * v) * (0.9 + 0.42 * cos(phase));
        ctx.fillRect(x - length / 2, h * (v + 0.009 * cos(phase)), length, Math.max(1, h * 0.014));
      }
      ctx.globalAlpha = 1;
    }

    return { reflect, draw };
  }
  return { wave, renderer };
})();
if (typeof document === 'undefined') {
  let engine;
  self.onmessage = ({ data }) => {
    if (data.surface) engine = moteurLac.renderer(data.surface);
    else if (data.source) engine.reflect(data.source, data.light, data.size);
    else {
      engine.draw(...data);
      self.postMessage(1);
    }
  };
}
