// The living code behind the page, visible between the blocks.
// Near the pointer the noise turns into real words. A band of light passes when the visitor scrolls or moves,
// then everything rests, so nothing keeps moving while someone reads.
(() => {
  const canvas = document.getElementById('code'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const words = ['0xFAZ', 'linux', 'capture the flag', 'web', 'cryptography', 'start from zero', 'forensics', 'Baku', 'reverse engineering', 'ask first', 'Caspian seal', 'networks', 'practice targets only', 'hexadecimal'];
  const noise = '0123456789abcdef{}<>/\\$#%&;=+';
  const CELL = 21, ROW = 30, REACH = 190;
  const any = list => list[Math.floor(Math.random() * list.length)];
  let width, height, cols, rows, cells, time = 0, energy = 0, last = 0, running = false, light = null;

  function build() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    cols = Math.ceil(width / CELL); rows = Math.ceil(height / ROW);
    cells = [];
    for (let r = 0; r < rows; r++) {
      let line = ' '.repeat(Math.floor(Math.random() * 8));
      while (line.length < cols) line += any(words) + '   ';
      for (let c = 0; c < cols; c++) cells.push({ noise: any(noise), word: line[c], base: .05 + Math.random() ** 3 * .22 });
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '600 16px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#25e6c8';
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i], x = (i % cols + .5) * CELL, y = (Math.floor(i / cols) + .5) * ROW;
      const band = Math.max(0, Math.sin(x * .0042 + y * .0065 - time * 1.7) - .72) / .28 * Math.min(1, energy * 2);
      const near = light ? Math.max(0, 1 - Math.hypot(x - light.x, y - light.y) / REACH) : 0;
      const shine = Math.max(near * 1.5, band * .75);
      const text = shine > .22 ? cell.word : cell.noise;
      if (text === ' ') continue;
      ctx.globalAlpha = Math.min(.95, cell.base + shine * .75);
      ctx.fillText(text, x, y);
    }
  }

  function frame(now) {
    if (now - last > 40) {
      const dt = Math.min(.08, (now - last) / 1000);
      last = now;
      time += dt;
      energy = Math.max(0, energy - dt / 4);
      for (let n = cells.length * .012 * energy; n > 0; n--) any(cells).noise = any(noise);
      draw();
    }
    running = energy > 0;
    if (running) requestAnimationFrame(frame);
  }
  function wake() {
    if (still.matches) return;
    energy = 1;
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || still.matches) return;
    light = { x: e.clientX, y: e.clientY };
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { light = null; wake(); });
  addEventListener('scroll', wake, { passive: true });
  // Phones change the window height while scrolling. Rebuild only when the size really changed.
  addEventListener('resize', () => { if (canvas.clientWidth !== width || canvas.clientHeight !== height) build(); });
  build();
  document.fonts?.ready.then(draw);
  wake();
})();
