/* ============================================================
   PAYSAGE, LOTUS — les trois feuilles posées sur le lac, leur reflet
   et les cercles qui s'en éloignent
   ============================================================ */
// Un seul petit canvas : les mêmes formes en SVG (une trentaine de copies
// superposées) obligeaient le navigateur à les retracer à chaque image.
const lotus = (() => {
  const canvas = opening.querySelector('.lotus-aube');
  const ctx = canvas.getContext('2d');
  const WIDTH = 160,
    HEIGHT = 108,
    SHORE = 68,
    STRIPS = 32;
  // Tracé, couleur, opacité, repli de la feuille avant le lever (degrés).
  const petals = [
    ['M80 68Q57 40 87 7Q115 38 80 68', null, 0.72, -17],
    ['M80 68Q57 57 68 14Q110 35 80 68', '#489b91', 0.69, 6],
    ['M80 68Q47 58 54 22Q95 33 80 68', '#167c72', 0.79, 22]
  ].map(([d, ...rest]) => [new Path2D(d), ...rest]);
  // Vie d'un cercle : avancement, échelle, opacité.
  const ring = [
    [0, 0.035, 0],
    [0.12, 0.19, 0.85],
    [0.38, 0.48, 0.54],
    [0.7, 0.77, 0.19],
    [1, 1, 0]
  ];
  const leaves = document.createElement('canvas');
  const brush = leaves.getContext('2d');
  let unit = 0,
    painted = -1,
    rows,
    startRow,
    rowStep;

  function resize(lake, height) {
    const b = canvas.getBoundingClientRect();
    unit = (b.width / WIDTH) * Math.min(devicePixelRatio, 2);
    if (!unit) return;
    canvas.width = leaves.width = Math.round(WIDTH * unit);
    canvas.height = Math.round(HEIGHT * unit);
    leaves.height = Math.round(SHORE * unit);
    painted = -1;
    // Correspondance avec les lignes du lac, pour onduler avec lui.
    rows = height;
    startRow = ((b.top + (b.height * SHORE) / HEIGHT - lake.top) * height) / lake.height;
    rowStep = (b.height * height) / (HEIGHT * lake.height);
  }

  function paintLeaves() {
    painted = daylight;
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.clearRect(0, 0, leaves.width, leaves.height);
    brush.lineWidth = 0.55;
    brush.strokeStyle = '#fff1ba';
    for (const [path, color, alpha, fold] of petals) {
      brush.setTransform(unit, 0, 0, unit, 0, 0);
      brush.translate(80, SHORE);
      brush.rotate((fold * (1 - daylight) * Math.PI) / 180);
      brush.translate(-80, -SHORE);
      if (color) brush.fillStyle = color;
      else {
        const jade = brush.createLinearGradient(0, 7, 0, SHORE);
        jade.addColorStop(0, '#f8d898');
        jade.addColorStop(0.23, '#8bc6b6');
        jade.addColorStop(1, '#276858');
        brush.fillStyle = jade;
      }
      brush.globalAlpha = alpha;
      brush.fill(path);
      brush.stroke(path);
    }
  }

  function draw(t) {
    if (!unit) return;
    if (painted !== daylight) paintLeaves();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(unit, 0, 0, unit, 0, 0);
    ctx.fillStyle = 'rgb(22 75 64 / 25%)';
    ctx.beginPath();
    ctx.ellipse(80, SHORE, 13, 1.6, 0, 0, 2 * Math.PI);
    ctx.fill();
    // Reflet : bandes retournées, moitié moins hautes, décalées par l'onde.
    for (let i = 0; i < STRIPS; i++) {
      const y = startRow + i * rowStep;
      const delta = (moteurLac.wave(y / rows, y, t) * i) / STRIPS;
      const from = SHORE - 2 * (i + 1.04 + delta * 1.35);
      const top = Math.max(0, from);
      const height = Math.min(SHORE, from + 2.08) - top;
      if (height <= 0) continue;
      ctx.save();
      ctx.globalAlpha = 0.42 * (1 - (i / STRIPS) ** 1.55);
      ctx.translate(delta * 2.1, SHORE + i + 1.04 - (top - from) / 2);
      ctx.scale(1, -0.5);
      ctx.drawImage(leaves, 0, top * unit, leaves.width, height * unit, 0, 0, WIDTH, height);
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const p = (t / 7.8 + i / 3) % 1;
      const k = ring.findIndex((step, n) => n < ring.length - 1 && p < ring[n + 1][0]);
      const [a, b] = [ring[k], ring[k + 1]];
      const mix = (n) => a[n] + ((p - a[0]) / (b[0] - a[0])) * (b[n] - a[n]);
      const scale = mix(1);
      ctx.lineWidth = 0.58 * scale;
      for (const [rx, ry, color, alpha] of [
        [72, 7.5, '#ffedbf', 0.82],
        [69, 7.15, '#24534b', 0.4]
      ]) {
        ctx.globalAlpha = alpha * mix(2);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.ellipse(80, SHORE, rx * scale, ry * scale, 0, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(leaves, 0, 0, WIDTH, SHORE);
  }
  return { resize, draw };
})();
