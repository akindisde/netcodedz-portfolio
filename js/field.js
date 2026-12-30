(function signalField() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "signal-field";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  const cell = 28;
  let cols = 0;
  let rows = 0;
  let pointerX = -999;
  let pointerY = -999;
  let frame = 0;
  let last = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    cols = Math.ceil(window.innerWidth / cell) + 1;
    rows = Math.ceil(window.innerHeight / cell) + 1;
  }

  function paint(time) {
    frame = 0;
    if (document.hidden) return;
    if (!reduce.matches && time - last < 32) {
      frame = requestAnimationFrame(paint);
      return;
    }
    last = time;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const t = time / 1000;
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const px = x * cell;
        const py = y * cell;
        const wave = Math.sin(x * 0.37 + y * 0.21 + t * 0.55);
        const climb = ((x + y + Math.floor(t * 0.7)) % 11) === 0;
        const dx = px + 8 - pointerX;
        const dy = py + 8 - pointerY;
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / 140);
        const alpha = 0.04 + Math.max(0, wave) * 0.05 + (climb ? 0.12 : 0) + near * 0.22;
        const spark = climb || near > 0.35;
        const dark = document.documentElement.dataset.theme === "dark";
        ctx.globalAlpha = dark ? alpha + 0.04 : alpha;
        ctx.fillStyle = spark ? (dark ? "#3d7bff" : "#1746e0") : (dark ? "#c9d0e6" : "#0e1218");
        ctx.fillRect(px + 10, py + 10, climb ? 7 : 4, climb ? 7 : 4);
      }
    }
    ctx.globalAlpha = 1;
    if (!reduce.matches) frame = requestAnimationFrame(paint);
  }

  function wake() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }

  resize();
  paint(0);
  window.addEventListener("resize", () => {
    resize();
    if (reduce.matches) paint(0);
    else wake();
  });
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  }, { passive: true });
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("themechange", () => {
    if (reduce.matches) paint(0);
    else wake();
  });
  reduce.addEventListener("change", () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    paint(0);
  });
})();
