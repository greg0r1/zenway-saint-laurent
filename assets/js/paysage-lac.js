/* ============================================================
   PAYSAGE, LAC — reflets, confiés à un worker quand c'est possible
   ============================================================ */
const eau = (() => {
  const { wave, renderer } = moteurLac;
  const lake = document.querySelector('#lac');
  const hills = [...ridges].slice(0, 6);
  const reflection = document.querySelector('#miroir-feuilles');
  const template = reflection.firstElementChild;
  const strips = [];
  let startRow, rowStep, rows;
  function fitLeaves(rect, height) {
    const bounds = reflection.getBoundingClientRect();
    rows = height;
    startRow = ((bounds.top - rect.top) * height) / rect.height;
    rowStep = (bounds.height * height) / (32 * rect.height);
    if (!rowStep || strips.length) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 32; i++) {
      const band = document.createElementNS(reflection.namespaceURI, 'svg');
      band.setAttribute('y', i);
      band.setAttribute('width', 160);
      band.setAttribute('height', 1.04);
      band.setAttribute('overflow', 'hidden');
      const leaf = template.cloneNode();
      leaf.setAttribute('opacity', 0.42 * (1 - (i / 32) ** 1.55));
      band.append(leaf);
      fragment.append(band);
      strips.push(leaf);
    }
    reflection.replaceChildren(fragment);
  }
  function rippleLeaves(t) {
    if (!rowStep) return;
    strips.forEach((leaf, i) => {
      const y = startRow + i * rowStep;
      const delta = (wave(y / rows, y, t) * i) / 32;
      leaf.setAttribute(
        'transform',
        'translate(' +
          (delta * 2.1).toFixed(3) +
          ' ' +
          (34 - i - delta * 1.35).toFixed(3) +
          ') scale(1 -.5)'
      );
    });
  }
  let worker,
    local,
    busy = false,
    pending;
  function fallback() {
    worker?.terminate();
    worker = null;
    const target = lake.cloneNode(false);
    lake.replaceWith(target);
    local = renderer(target);
    reflect(0);
  }
  if (
    location.protocol !== 'file:' &&
    window.Worker &&
    lake.transferControlToOffscreen &&
    window.OffscreenCanvas &&
    OffscreenCanvas.prototype.transferToImageBitmap
  ) {
    try {
      worker = new Worker('assets/js/paysage-lac-moteur.js');
      const surface = lake.transferControlToOffscreen();
      worker.onerror = fallback;
      worker.onmessage = () => {
        busy = false;
        if (pending) {
          const latest = pending;
          pending = null;
          send(latest);
        }
      };
      worker.postMessage({ surface }, [surface]);
    } catch {
      fallback();
    }
  } else local = renderer(lake);
  let scaleX, scaleY, positions, previous;
  function reflect() {
    const rect = document.querySelector('#lac').getBoundingClientRect();
    const d = Math.min(devicePixelRatio, 1.5, 1500 / rect.width, 320 / rect.height);
    const w = Math.round(rect.width * d),
      h = Math.round(rect.height * d);
    if (!w || !h) return;
    fitLeaves(rect, h);
    scaleX = w / rect.width;
    scaleY = (0.38 * h) / rect.height;
    const solar = disk.getBoundingClientRect();
    const light = (solar.left + solar.width / 2 - rect.left) * scaleX;
    previous = null;
    pending = null;
    // Chaque plan est inversé une seule fois, à la résolution du lac.
    const source = hills.map((hill) => {
      const height = Math.ceil(hill.offsetHeight * scaleY);
      const layer = worker ? new OffscreenCanvas(w, height) : document.createElement('canvas');
      layer.width = w;
      layer.height = height;
      const brush = layer.getContext('2d');
      brush.setTransform(1, 0, 0, -1, 0, height);
      if (hill.naturalWidth) brush.drawImage(hill, 0, 0, w, height);
      return worker ? layer.transferToImageBitmap() : layer;
    });
    if (worker) {
      try {
        worker.postMessage({ source, light, size: [w, h] }, source);
      } catch {
        fallback();
      }
    } else local.reflect(source, light, [w, h]);
  }
  function draw(time, progress) {
    if (previous !== progress) {
      previous = progress;
      const rect = document.querySelector('#lac').getBoundingClientRect();
      positions = hills.map((hill) => {
        const b = hill.getBoundingClientRect();
        return [
          (b.left - rect.left) * scaleX,
          (rect.top - b.bottom) * scaleY,
          b.width * scaleX,
          b.height * scaleY
        ];
      });
    }
    rippleLeaves(time);
    send([time, sunlit, progress, positions]);
  }
  // Une seule image en attente, même sur écran à fréquence élevée.
  function send(data) {
    if (!worker) {
      local.draw(...data);
      return;
    }
    if (busy) {
      pending = data;
      return;
    }
    busy = true;
    worker.postMessage(data);
  }
  return { reflect, draw };
})();
