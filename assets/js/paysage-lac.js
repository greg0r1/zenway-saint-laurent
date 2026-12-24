/* ============================================================
   PAYSAGE, LAC — reflets, confiés à un worker quand c'est possible
   ============================================================ */
const eau = (() => {
  const { renderer } = moteurLac;
  const lake = document.querySelector('#lac');
  const hills = [...ridges].slice(0, 6);
  let worker,
    local,
    busy = false,
    pending;
  // Déclarées avant la création du worker : son repli appelle reflect() aussitôt.
  let scaleX, scaleY, positions, previous;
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
  function reflect() {
    const rect = document.querySelector('#lac').getBoundingClientRect();
    const d = Math.min(devicePixelRatio, 1.5, 1500 / rect.width, 320 / rect.height);
    const w = Math.round(rect.width * d),
      h = Math.round(rect.height * d);
    if (!w || !h) return;
    lotus.resize(rect, h);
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
    lotus.draw(time);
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
