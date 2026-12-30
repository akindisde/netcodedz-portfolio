function loopViewport(viewport, options) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const speed = options && Number.isFinite(Number(options.speed)) ? Number(options.speed) : 0.32;
  const fit = Boolean(options && options.fit);
  const center = Boolean(options && options.center);
  const wheel = Boolean(options && options.wheel);
  let track = viewport.querySelector(":scope > .track");
  if (!track) {
    track = document.createElement("div");
    track.className = "track";
    while (viewport.firstChild) track.append(viewport.firstChild);
    viewport.append(track);
  }
  let originals = [];
  let offset = 0;
  let velocity = 0;
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastT = 0;
  let setWidth = 0;
  let paused = false;
  let frame = 0;
  let pressed = null;
  let looping = true;
  let placed = false;
  let touched = false;

  function collect() {
    if (!track.isConnected) {
      track = document.createElement("div");
      track.className = "track";
      viewport.append(track);
    }
    const loose = [...viewport.children].filter((node) => node !== track);
    if (loose.length) {
      track.replaceChildren();
      loose.forEach((node) => track.append(node));
    }
    track.querySelectorAll("[data-clone]").forEach((node) => node.remove());
    originals = [...track.children];
  }

  function gapSize() {
    return parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
  }

  function contentWidth() {
    if (!originals.length) return 0;
    const gap = gapSize();
    return originals.reduce((sum, node) => sum + node.getBoundingClientRect().width + gap, 0);
  }

  function fittedWidth() {
    const pad = (parseFloat(getComputedStyle(track).paddingLeft) || 0) + (parseFloat(getComputedStyle(track).paddingRight) || 0);
    return Math.max(0, contentWidth() - gapSize()) + pad;
  }

  function centerFirst() {
    const first = originals[0];
    if (!first || !looping) return;
    draw();
    const view = viewport.getBoundingClientRect();
    const box = first.getBoundingClientRect();
    const shift = ((box.left + box.right) / 2) - ((view.left + view.right) / 2);
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    offset += dir * shift;
    wrap();
    draw();
  }

  function measure() {
    collect();
    setWidth = contentWidth();
    looping = !(fit && setWidth > 0 && fittedWidth() <= viewport.clientWidth + 1);
    viewport.classList.toggle("is-fit", !looping);
    if (!looping) {
      offset = 0;
      velocity = 0;
      track.style.transform = "none";
      track.style.marginInline = "auto";
      return;
    }
    track.style.marginInline = "";
    const copies = Math.max(2, Math.ceil((viewport.clientWidth * 2) / Math.max(setWidth, 1)) + 1);
    track.querySelectorAll("[data-clone]").forEach((node) => node.remove());
    for (let copy = 1; copy < copies; copy += 1) {
      for (const node of originals) {
        const clone = node.cloneNode(true);
        clone.dataset.clone = "true";
        clone.setAttribute("aria-hidden", "true");
        clone.tabIndex = -1;
        track.append(clone);
      }
    }
    if (center && !placed) {
      centerFirst();
      placed = true;
    } else {
      wrap();
    }
    draw();
  }

  function wrap() {
    if (setWidth <= 0) return;
    offset = ((offset % setWidth) + setWidth) % setWidth;
  }

  function draw() {
    if (!looping) {
      track.style.transform = "none";
      return;
    }
    const dir = document.documentElement.dir === "rtl" ? 1 : -1;
    track.style.transform = `translate3d(${dir * offset}px, 0, 0)`;
  }

  function tick() {
    frame = 0;
    if (document.hidden) return;
    if (looping && !dragging) {
      if (Math.abs(velocity) > 0.05) {
        offset += velocity;
        velocity *= reduce.matches ? 0 : 0.94;
      } else if (!paused && !reduce.matches) {
        offset += speed;
      }
      wrap();
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !looping) return;
    wake();
    touched = true;
    dragging = true;
    moved = 0;
    velocity = 0;
    pressed = event.target.closest(".project-card, .person-card");
    lastX = event.clientX;
    lastT = performance.now();
    try { viewport.setPointerCapture(event.pointerId); } catch (err) { /* A cancelled pointer cannot be captured. */ }
    viewport.classList.add("is-dragging");
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!dragging || !looping) return;
    const now = performance.now();
    const dx = event.clientX - lastX;
    const dt = Math.max(now - lastT, 1);
    moved += Math.abs(dx);
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    offset -= dir * dx;
    velocity = (-dir * dx) / dt * 16;
    lastX = event.clientX;
    lastT = now;
    wrap();
    draw();
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    if (reduce.matches) velocity = 0;
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  viewport.addEventListener("pointerenter", () => { paused = true; });
  viewport.addEventListener("pointerleave", () => { paused = false; });
  if (wheel) {
    viewport.addEventListener("wheel", (event) => {
      if (!looping) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      touched = true;
      paused = true;
      offset += delta;
      wrap();
      draw();
      wake();
    }, { passive: false });
  }
  window.addEventListener("resize", measure);
  document.addEventListener("visibilitychange", wake);
  measure();
  draw();
  frame = requestAnimationFrame(tick);

  return {
    dragged() { return moved > 6; },
    pressed() { return pressed; },
    pause() { paused = true; },
    resume() { paused = false; wake(); },
    syncFit() {
      if (center && !touched) placed = false;
      measure();
    },
    recenter() {
      if (touched) {
        measure();
        return;
      }
      placed = false;
      measure();
    },
    nudge(dx) {
      if (!looping) return;
      touched = true;
      offset += dx;
      wrap();
      draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}

function railMotion(rail, options) {
  return loopViewport(rail, Object.assign({ speed: 0.34 }, options || {}));
}
