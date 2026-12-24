/* ============================================================
   PAYSAGE, OISEAUX — envol des trois oiseaux
   ============================================================ */
const oiseaux = (() => {
  const sky = opening.querySelector('.flight');
  const ns = 'http://www.w3.org/2000/svg';
  function shape(parent, tag, attributes) {
    const node = document.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }
  const flock = [
    // Décalage, taille, fréquence, inclinaison, position de départ.
    [0, 0.78, 3.55, -6, 0.519],
    [0.34, 1, 3.12, 4, 0.486],
    [0.68, 0.64, 3.84, -2, 0.458]
  ].map(([delay, size, hz, bank, start], i) => {
    const bird = shape(sky, 'svg', { viewBox: '-32 -24 64 48' });
    const wings = [-1, 1].map((side) =>
      shape(bird, 'path', { transform: 'scale(' + side + ' 1)' })
    );
    shape(bird, 'path', { d: 'M-2 2Q-3 -1 0 -3Q2 -4 3 -2L6 -1L3 0L1 4L3 7L-3 6Z' });
    return { bird, wings, delay, size, hz, bank, start, i };
  });
  const { sin, cos, PI } = Math;
  const unit = (x) => Math.max(0, Math.min(1, x));
  let width, height, small;
  function resize() {
    width = sky.clientWidth;
    height = sky.clientHeight;
    small = matchMedia('(max-width:760px)').matches;
  }
  function fly(elapsed) {
    for (const { bird, wings, delay, size, hz, bank, start, i } of flock) {
      const t = elapsed - 1.42 - delay;
      bird.style.visibility = t < 0 ? 'hidden' : 'visible';
      if (t < 0) continue;
      const p = unit(t / (4.8 - 0.18 * i));
      const climb = 1 - (1 - p) ** 2;
      const travel = Math.max(0, t - 4.8 + 0.18 * i);
      const cruise = travel - 0.5 * (1 - Math.exp(-2 * travel));
      const bend = sin(p * PI);
      const x = small
        ? 0.95 - i * 0.056 - 0.19 * p - 0.039 * cruise + 0.035 * bend
        : start + (0.073 - 0.015 * i) * p + 0.043 * cruise + (0.019 - i * 0.012) * bend;
      const y = small
        ? 0.63 - i * 0.014 - (0.125 - i * 0.029) * climb
        : 0.805 - (0.64 - i * 0.046) * climb + 0.012 * i * bend;
      // Le poignet précède la pointe de l’aile. Les coups accélérés
      // du décollage font place à des phases de vol plané.
      const smooth = (v) => v * v * (3 - 2 * v);
      const glide =
        smooth(unit((t - 1.25) * 1.6)) * smooth(unit(1.7 * sin(2.15 * t + i * 1.6) + 0.52));
      const phase = 2 * PI * (hz * (0.66 * t + 0.51 * (1 - Math.exp(-t / 1.5)))) + i * 1.7;
      const stroke = (1 - glide) * (0.88 - 0.32 * climb);
      wings.forEach((path, j) => {
        const a = phase + j * 0.13;
        const elbow = -5 - 6 * stroke * cos(a);
        const tip = -8 - 18 * stroke * cos(a - 0.68);
        const span = 29 - 6 * stroke * Math.abs(cos(a - 0.6));
        path.setAttribute(
          'd',
          `M0 2 Q7 ${elbow - 3} 14 ${elbow - 2} Q22 ${elbow - 2} ${span} ${tip} Q22 ${elbow + 2} 15 ${elbow + 1} Q9 ${elbow + 1} 0 4Z`
        );
      });
      const tilt = bank + 5 * sin(1.8 * t + i) + bend * (small ? -8 : 7);
      const bob = 0.009 * sin(t * 1.7 + i) + 0.002 * stroke * sin(phase - 0.8);
      bird.style.transform =
        'translate3d(' +
        x * width +
        'px,' +
        (y + bob) * height +
        'px,0) rotate(' +
        tilt +
        'deg) scale(' +
        size * (0.52 + 0.48 * climb) +
        ')';
    }
  }
  return { resize, fly };
})();
