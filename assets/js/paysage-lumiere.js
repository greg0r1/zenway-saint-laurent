/* ============================================================
   PAYSAGE, LUMIÈRE — part visible du soleil, contre-jour, ombre portée
   ============================================================ */
// Silhouettes des six SVG, échantillonnées tous les 10 points du viewBox.
const profiles = [
  [
    297, 301, 309, 309, 315, 326, 325, 325, 332, 334, 340, 352, 359, 357, 360, 358, 356, 362, 364,
    363, 363, 364, 362, 373, 380, 389, 400, 400, 399, 406, 409, 408, 413, 411, 402, 399, 403, 400,
    405, 410, 406, 402, 403, 401, 396, 401, 395, 385, 379, 377, 373, 379, 383, 385, 388, 392, 395,
    404, 410, 412, 416, 412, 409, 412, 416, 417, 424, 427, 423, 427, 433, 433, 436, 440, 429, 422,
    419, 414, 409, 412, 408, 402, 403, 402, 405, 410, 415, 411, 410, 404, 401, 401, 399, 395, 394,
    385, 380, 384, 386, 383, 382, 378, 363, 356, 351, 340, 331, 324, 306, 292, 290, 283, 280, 279,
    275, 264, 262, 256, 251, 251, 246, 236, 229, 225, 220, 226, 227, 226, 226, 222, 216, 221, 218,
    212, 206, 196, 179, 174, 172, 164, 162, 159, 149, 143, 145, 141, 138, 138, 127, 113, 109, 104,
    99, 100, 97, 89, 84, 85, 82, 85, 82
  ],
  [
    302, 309, 310, 319, 321, 325, 334, 341, 343, 345, 345, 347, 355, 364, 372, 381, 385, 384, 395,
    397, 400, 408, 404, 396, 399, 398, 397, 408, 415, 414, 418, 427, 431, 440, 451, 455, 453, 455,
    456, 456, 467, 471, 474, 477, 480, 481, 491, 495, 497, 496, 490, 480, 479, 474, 468, 467, 460,
    449, 449, 452, 447, 454, 454, 446, 442, 441, 433, 432, 437, 430, 426, 426, 427, 428, 438, 441,
    440, 441, 436, 433, 433, 431, 425, 421, 410, 405, 405, 406, 405, 411, 406, 399, 402, 403, 399,
    402, 402, 388, 388, 389, 389, 392, 403, 400, 400, 405, 406, 408, 411, 408, 399, 392, 383, 376,
    373, 371, 363, 359, 350, 343, 343, 338, 330, 323, 312, 293, 288, 281, 273, 270, 265, 252, 251,
    252, 249, 251, 252, 242, 230, 227, 218, 211, 208, 200, 187, 180, 173, 169, 168, 165, 157, 147,
    138, 126, 122, 115, 104, 98, 88, 77, 79
  ],
  [
    401, 400, 404, 406, 408, 405, 406, 411, 413, 418, 424, 422, 415, 418, 413, 413, 422, 427, 423,
    429, 434, 434, 447, 455, 454, 454, 454, 447, 448, 449, 449, 444, 443, 440, 439, 446, 449, 456,
    456, 454, 451, 454, 453, 457, 460, 459, 457, 465, 470, 477, 495, 501, 503, 509, 516, 514, 522,
    528, 521, 518, 517, 512, 515, 523, 522, 521, 519, 516, 512, 516, 512, 508, 501, 491, 484, 483,
    483, 483, 488, 482, 481, 485, 488, 486, 491, 485, 475, 469, 466, 458, 458, 459, 449, 444, 443,
    436, 436, 439, 430, 420, 412, 400, 394, 389, 387, 381, 378, 373, 372, 378, 382, 385, 389, 385,
    379, 383, 381, 380, 383, 380, 370, 374, 375, 374, 380, 384, 373, 369, 367, 356, 353, 351, 340,
    327, 321, 311, 309, 312, 311, 307, 304, 297, 294, 294, 289, 285, 277, 266, 255, 255, 250, 247,
    248, 242, 230, 227, 223, 211, 209, 198, 177
  ],
  [
    428, 434, 438, 440, 446, 456, 457, 456, 462, 462, 465, 477, 487, 486, 491, 491, 486, 489, 494,
    492, 491, 492, 486, 489, 496, 505, 513, 519, 519, 524, 528, 530, 537, 538, 532, 526, 527, 523,
    528, 534, 532, 528, 530, 525, 522, 527, 524, 513, 506, 501, 488, 490, 493, 492, 490, 492, 492,
    495, 504, 508, 511, 510, 506, 504, 509, 509, 515, 519, 516, 518, 524, 526, 532, 540, 535, 528,
    527, 521, 514, 518, 516, 508, 507, 508, 504, 511, 521, 518, 518, 518, 513, 513, 518, 514, 514,
    511, 505, 504, 508, 511, 515, 515, 506, 504, 499, 492, 485, 481, 467, 452, 446, 438, 431, 433,
    430, 417, 417, 411, 403, 403, 403, 391, 384, 379, 370, 370, 374, 376, 373, 376, 371, 373, 375,
    374, 373, 366, 354, 347, 344, 337, 336, 335, 326, 319, 321, 319, 318, 321, 316, 305, 300, 296,
    288, 290, 292, 285, 281, 284, 281, 287, 292
  ],
  [
    455, 458, 458, 466, 465, 466, 473, 479, 478, 482, 482, 477, 479, 487, 493, 499, 507, 506, 512,
    515, 520, 526, 528, 519, 520, 516, 511, 517, 523, 521, 523, 528, 528, 537, 550, 554, 553, 559,
    556, 554, 562, 570, 571, 576, 582, 581, 590, 598, 604, 607, 609, 600, 598, 596, 590, 590, 586,
    576, 571, 569, 565, 571, 573, 567, 561, 560, 551, 549, 552, 546, 541, 538, 535, 532, 541, 547,
    547, 548, 549, 544, 545, 548, 544, 539, 531, 522, 518, 519, 517, 520, 520, 513, 512, 514, 511,
    513, 515, 503, 501, 499, 495, 497, 508, 510, 509, 515, 518, 522, 532, 536, 531, 530, 523, 517,
    516, 518, 512, 509, 506, 499, 497, 498, 496, 492, 486, 470, 464, 455, 448, 444, 440, 429, 424,
    425, 421, 424, 430, 426, 416, 415, 407, 402, 400, 396, 383, 377, 371, 365, 366, 368, 361, 355,
    349, 338, 332, 327, 319, 311, 301, 288, 286
  ],
  [
    555, 553, 557, 556, 558, 558, 556, 556, 559, 563, 568, 569, 563, 563, 557, 554, 557, 563, 556,
    561, 561, 560, 568, 582, 582, 583, 586, 579, 577, 579, 579, 573, 572, 565, 558, 562, 567, 568,
    569, 569, 563, 561, 560, 563, 563, 562, 555, 555, 557, 563, 575, 585, 586, 592, 601, 599, 609,
    619, 616, 614, 617, 609, 610, 620, 622, 621, 625, 623, 619, 624, 624, 624, 618, 612, 601, 596,
    596, 596, 598, 597, 596, 596, 599, 600, 608, 608, 603, 598, 596, 585, 587, 589, 580, 578, 576,
    570, 568, 575, 569, 564, 557, 546, 535, 531, 526, 519, 514, 507, 502, 501, 508, 509, 514, 513,
    510, 509, 511, 509, 514, 515, 506, 508, 509, 509, 517, 526, 521, 521, 522, 515, 513, 517, 508,
    497, 494, 485, 478, 482, 484, 479, 480, 478, 474, 475, 476, 476, 472, 464, 456, 452, 452, 450,
    453, 453, 446, 444, 445, 438, 438, 436, 422
  ]
];
const disk = opening.querySelector('.dawn');
const portrait = opening.querySelector('.pose');
let sunlit = 0,
  daylight = 0;
// Le lever est calculé une fois, puis confié à des animations d'opacité, de
// filtre et de déplacement, que le navigateur joue sans redessiner la scène.
const aube = (() => {
  const PAUSE = 650,
    LEVER = 5400,
    FIN = PAUSE + LEVER,
    ETAPES = 30;
  const cast = portrait.querySelector('.cast');
  const edgeLight = document.getElementById('direction');
  const { min, max, sin, sqrt, PI } = Math;
  const unit = (x) => max(0, min(1, x));
  let steps = [],
    running = [];

  // Même courbe que l'animation CSS « ascension » : cubic-bezier(.36,.03,.24,1).
  function ease(x) {
    let low = 0,
      high = 1;
    for (let i = 0; i < 22; i++) {
      const u = (low + high) / 2;
      if (3 * u * (1 - u) ** 2 * 0.36 + 3 * u * u * (1 - u) * 0.24 + u ** 3 < x) low = u;
      else high = u;
    }
    return 3 * low * (1 - low) ** 2 * 0.03 + 3 * low * low * (1 - low) + low ** 3;
  }

  // Projection affine de l'ombre autour de la droite passant par les deux pieds.
  function shadow(b, solarX, solarY) {
    const altitude = unit((b.bottom - solarY) / b.height);
    const direction = max(-1, min(1, (solarX - b.left) / b.width - 0.27));
    const length = 0.19 / (1 + altitude * 4.8);
    const lean = direction * length * 6;
    const slope = 0.07,
      origin = 0.929;
    const matrix = [
      1 - lean * slope,
      ((1 + length) * slope * b.height) / b.width,
      (lean * b.width) / b.height,
      -length,
      -lean * origin * b.width,
      (1 + length) * origin * b.height
    ];
    return { altitude, direction, transform: 'matrix(' + matrix.join(',') + ')' };
  }

  function measure() {
    const bounds = Array.from(ridges)
      .slice(0, 6)
      .map((el) => el.getBoundingClientRect());
    const base = sun.getBoundingClientRect();
    const figure = portrait.getBoundingClientRect();
    const radius = base.width / 2;
    const center = base.left + radius;
    const samples = [];
    let finalArea = 0,
      below = 0;
    for (let j = 0; j < 64; j++) {
      const u = (j + 0.5) / 32 - 1;
      const x = center + radius * u;
      const half = radius * sqrt(1 - u * u);
      let crest = Infinity;
      bounds.forEach((b, i) => {
        const n = unit((x - b.left) / b.width) * 160;
        const k = min(159, Math.floor(n)),
          p = profiles[i];
        crest = min(crest, b.top + (b.height * (p[k] + (n - k) * (p[k + 1] - p[k]))) / 600);
      });
      const edge = crest - base.top - radius + half;
      below = max(below, edge);
      samples.push([2 * half, edge]);
      finalArea += min(2 * half, max(0, edge));
    }
    below += 6;
    sun.style.setProperty('--below', below + 'px');
    steps = Array.from({ length: ETAPES + 1 }, (_, k) => {
      const drop = below * (1 - ease(k / ETAPES));
      const area = samples.reduce((sum, [h, edge]) => sum + min(h, max(0, edge - drop)), 0);
      const direct = unit(area / max(1, finalArea));
      const day = 0.35 * unit(1 - drop / below) + 0.65 * direct;
      return {
        offset: (PAUSE + (k / ETAPES) * LEVER) / FIN,
        direct,
        day,
        warm: sin(PI * day),
        ...shadow(figure, center, base.top + drop + radius)
      };
    });
    // État final : c'est lui qui reste quand les animations se retirent.
    const end = steps[ETAPES];
    portrait.style.setProperty('--direct', end.direct.toFixed(3));
    cast.style.transform = end.transform;
    edgeLight.setAttribute('dx', (-5.6 * end.direction).toFixed(2));
    edgeLight.setAttribute('dy', (0.32 + end.altitude * 2).toFixed(2));
  }

  function stop() {
    running.forEach((animation) => animation.cancel());
    running = [];
  }

  function start(time) {
    stop();
    if (time >= FIN) return;
    const play = (el, frame, pseudoElement) => {
      if (!el) return;
      const frames = steps.map((s) => ({ offset: s.offset, ...frame(s) }));
      const first = { ...frames[0], offset: 0 };
      if (el.matches('.lotus-aube')) first.opacity = 0;
      const animation = el.animate([first, ...frames], {
        duration: FIN,
        fill: 'both',
        pseudoElement
      });
      animation.currentTime = time;
      running.push(animation);
    };
    const find = (selector) => opening.querySelector(selector);
    const light = (low, gain) => (s) => ({ filter: `brightness(${low + gain * s.day})` });
    play(find('.ciel'), ({ day, warm }) => ({
      backgroundColor: `rgb(${200 + 48 * day + 22 * warm} ${208 + 37 * day} ${222 + 16 * day - 20 * warm})`
    }));
    play(find('.mountains'), ({ day }) => ({
      filter: `brightness(${0.69 + 0.31 * day}) saturate(${0.65 + 0.35 * day})`
    }));
    play(find('#lac'), ({ warm }) => ({ filter: `hue-rotate(${-29 * warm}deg)` }));
    for (const [name, density, loss, x, y] of [
      ['.hauteurs', 0.54, 1.55, 5, -8],
      ['.vallon', 0.62, 1.22, -6, -11],
      ['.rive', 0.76, 1, 8, -15]
    ])
      play(find(name), ({ day }) => ({
        opacity: unit(density * (1 - day * loss)),
        translate: `${x * day}% ${y * day}%`
      }));
    play(portrait, light(0.65, 0.35), '::before');
    play(portrait.querySelector('img'), ({ day }) => ({
      filter: `brightness(${0.82 + 0.23 * day}) contrast(0.97)`
    }));
    play(find('.prairie'), light(0.58, 0.42));
    play(cast, ({ direct, transform }) => ({ opacity: 0.08 + 0.44 * direct, transform }));
    play(find('.rim'), ({ direct }) => ({ opacity: 0.89 * direct }));
    play(find('.lotus-aube'), ({ day }) => ({
      opacity: 0.44 + 0.48 * day,
      filter: `brightness(${0.63 + 0.37 * day})`
    }));
  }

  // Valeurs suivies par le lac et les feuilles, qui sont dessinés par le script.
  function follow(time) {
    const x = unit((time - PAUSE) / LEVER) * ETAPES;
    const k = min(ETAPES - 1, Math.floor(x));
    const mix = (name) => steps[k][name] + (x - k) * (steps[k + 1][name] - steps[k][name]);
    sunlit = mix('direct');
    daylight = mix('day');
  }

  return {
    FIN,
    measure,
    start,
    stop,
    follow,
    pause: () => running.forEach((animation) => animation.pause()),
    resume: () => running.forEach((animation) => animation.play())
  };
})();
