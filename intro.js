// The opening animation on the home page, about 3 seconds long, on the first visit and on every reload.
// The falling codes are the name itself: 30 78 46 41 5a is "0xFAZ" in hexadecimal.
// A short script in the <head> of index.html decides whether to play it.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  window.introReady = true;
  const box = document.getElementById('intro'), canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  const title = document.querySelector('h1');
  const letters = [...title.textContent];
  const codes = letters.map(c => c.charCodeAt(0).toString(16).padStart(2, '0'));
  const MONO = '"JetBrains Mono", Consolas, monospace', HEAD = 'Oxanium, Verdana, sans-serif';
  // Times in seconds: codes gather, turn into letters, then fly to the page title.
  const GATHER = 1, TURN = 1.75, LEAVE = 2.4, END = 3.15;
  const CELL = 26, STEP = 38;
  const part = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
  const mix = (a, b, x) => a + (b - a) * x;
  let width, height, columns, start = 0, done = false;

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = box.clientWidth; height = box.clientHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    columns = Array.from({ length: Math.ceil(width / STEP) }, () => ({ delay: Math.random() * .9, speed: height * (.75 + Math.random() * .6), length: 7 + Math.random() * 12 }));
  }

  // Where each letter of the real title sits right now.
  function targets() {
    const style = getComputedStyle(title), size = parseFloat(style.fontSize);
    ctx.font = `700 ${size}px ${HEAD}`;
    const ascent = ctx.measureText('0').fontBoundingBoxAscent;
    return letters.map((_, i) => {
      const range = document.createRange();
      range.setStart(title.firstChild, i); range.setEnd(title.firstChild, i + 1);
      const r = range.getBoundingClientRect();
      return { x: r.left, y: r.top + ascent, w: r.width, size };
    });
  }

  function rain(t) {
    const leaving = part(t, LEAVE, END), fade = mix(1, .3, part(t, GATHER, TURN)) * (1 - leaving);
    ctx.font = `17px ${MONO}`;
    ctx.textAlign = 'center';
    columns.forEach((c, n) => {
      if (t < c.delay) return;
      const head = Math.floor((t - c.delay) * c.speed * (1 + leaving) / CELL);
      for (let k = 0; k < c.length; k++) {
        const row = head - k, y = row * CELL;
        if (row < 0 || y > height + CELL) continue;
        ctx.globalAlpha = fade * (1 - k / c.length) * (k ? .6 : 1);
        ctx.fillStyle = k ? '#25e6c8' : '#f2fbfc';
        ctx.fillText(codes[(n * 2 + row) % 5], (n + .5) * STEP, y);
      }
    });
  }

  function word(t) {
    if (t < GATHER - .2) return;
    const goal = targets(), first = goal[0], last = goal[4], span = last.x + last.w - first.x;
    const scale = Math.min(width * .72, 720) / span, size = first.size * scale;
    const from = [[.12, .3], [.34, .78], [.55, .16], [.72, .7], [.9, .4]];
    letters.forEach((letter, i) => {
      const g = goal[i], late = i * .035;
      const mid = { x: width / 2 + (g.x + g.w / 2 - first.x - span / 2) * scale, y: height / 2 + size * .35 };
      const turn = part(t, TURN + late, TURN + .3 + late);
      if (turn < 1) {
        // The code flies in and leaves a short trail behind it.
        for (let k = 7; k >= 0; k--) {
          const go = ease(part(t - k * .022, GATHER + late, TURN + late));
          if (k && go === ease(part(t, GATHER + late, TURN + late))) continue;
          ctx.globalAlpha = part(t, GATHER - .2, GATHER) * (1 - turn) * (k ? .22 * (1 - k / 8) : 1);
          ctx.fillStyle = '#25e6c8';
          ctx.textAlign = 'center';
          ctx.font = `600 ${mix(17, size * .36, go)}px ${MONO}`;
          ctx.fillText(codes[i], mix(from[i][0] * width, mid.x, go), mix(from[i][1] * height, mid.y - size * .2, go));
        }
      }
      if (turn > 0) {
        const go = ease(part(t, LEAVE, END));
        ctx.globalAlpha = turn;
        ctx.fillStyle = go < 1 ? `rgb(${mix(37, 242, go)} ${mix(230, 251, go)} ${mix(200, 252, go)})` : '#f2fbfc';
        ctx.textAlign = 'left';
        ctx.font = `700 ${mix(size, g.size, go)}px ${HEAD}`;
        ctx.fillText(letter, mix(mid.x - g.w * scale / 2, g.x, go), mix(mid.y, g.y, go));
      }
    });
  }

  function frame(now) {
    if (done) return;
    start ||= now;
    const t = (now - start) / 1000;
    if (t >= END) return finish();
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    // The dark cover melts away while the letters travel to the title.
    ctx.globalAlpha = 1 - part(t, LEAVE + .1, END - .1);
    ctx.fillStyle = '#071c2b';
    ctx.fillRect(0, 0, width, height);
    rain(t);
    word(t);
    requestAnimationFrame(frame);
  }

  function finish() {
    done = true;
    root.classList.remove('intro');
    box.remove();
    removeEventListener('resize', resize);
  }

  addEventListener('resize', resize);
  resize();
  document.fonts?.load(`700 40px ${HEAD}`);
  requestAnimationFrame(frame);
})();
