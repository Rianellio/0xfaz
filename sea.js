// The sea in the hero. Its bytes are real: they spell a message in hexadecimal.
// It moves for a few seconds after loading and when the pointer touches it, then rests.
(() => {
  const canvas = document.getElementById('sea');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const bytes = [...'You found the message in the sea. Welcome to 0xFAZ. '].map(c => c.charCodeAt(0).toString(16).padStart(2, '0'));
  let width, height, time = 0, energy = 1, last = 0, running = false, touch = null;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#25e6c8';
    ctx.textAlign = 'center';
    let n = 0;
    // Rows get larger and further apart towards the viewer.
    for (let row = 0, y = 14; y < height + 20; row++) {
      const depth = Math.min(1, y / height), size = 9 + depth * 11, step = size * 2.1;
      ctx.font = `${size}px "JetBrains Mono", Consolas, monospace`;
      for (let x = step / 2; x < width + step; x += step) {
        const wave = Math.sin(x * .008 / (.5 + depth) + time + row * .55) + Math.sin(x * .017 - time * .7 + row * .9) * .6;
        let lift = wave * (2 + depth * 6), glow = .13 + Math.max(0, wave) * .24;
        if (touch) {
          const d = Math.hypot(x - touch.x, (y - touch.y) * 1.8), near = Math.max(0, 1 - d / 190) * energy;
          lift += Math.sin(d * .06 - time * 5) * 9 * near;
          glow += near * .5;
        }
        ctx.globalAlpha = Math.min(.95, glow * (.35 + depth * .65));
        ctx.fillText(bytes[n++ % bytes.length], x, y + lift);
      }
      y += size * 1.25;
    }
  }
  function frame(now) {
    if (now - last > 33) {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      time += dt * 1.5 * energy;
      energy = Math.max(0, energy - dt / 4.8);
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
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  document.getElementById('top').addEventListener('pointermove', e => {
    const box = canvas.getBoundingClientRect();
    if (e.clientY < box.top) return;
    touch = { x: e.clientX - box.left, y: e.clientY - box.top };
    wake();
  });
  addEventListener('resize', resize);
  resize();
  document.fonts?.ready.then(draw);
  wake();
})();
