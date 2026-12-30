let glitchRun = 0;
let glitchFrame = 0;

function glitchStop(stage) {
  glitchRun += 1;
  if (glitchFrame) cancelAnimationFrame(glitchFrame);
  glitchFrame = 0;
  if (!stage) return;
  stage.querySelectorAll(".glitch-ghost, .glitch-scan").forEach((node) => node.remove());
  const panel = stage.querySelector(".detail");
  if (panel) panel.classList.remove("glitch-in", "settle");
}

function boxOf(panel) {
  const box = panel.getBoundingClientRect();
  return { left: box.left, top: box.top, width: box.width, height: box.height };
}

function sameBox(a, b) {
  return a && b
    && Math.abs(a.left - b.left) < 1
    && Math.abs(a.top - b.top) < 1
    && Math.abs(a.width - b.width) < 1
    && Math.abs(a.height - b.height) < 1;
}

function placeGhost(ghost, box) {
  ghost.style.left = box.left + "px";
  ghost.style.top = box.top + "px";
  ghost.style.width = box.width + "px";
  ghost.style.height = box.height + "px";
}

function glitchOpen(stage, panel, onDone) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  glitchStop(stage);
  const run = glitchRun;
  stage.hidden = false;
  stage.classList.add("open");
  const finish = () => {
    if (run !== glitchRun) return;
    panel.classList.remove("glitch-in");
    stage.querySelectorAll(".glitch-ghost, .glitch-scan").forEach((node) => node.remove());
    if (onDone) onDone();
  };
  if (reduce) {
    panel.classList.add("settle");
    finish();
    return;
  }

  let previous = null;
  let stable = 0;
  let tries = 0;

  function begin() {
    if (run !== glitchRun) return;
    const box = boxOf(panel);
    tries += 1;
    stable = sameBox(previous, box) && box.width > 8 && box.height > 8 ? stable + 1 : 0;
    previous = box;
    if (stable < 2 && tries < 16) {
      glitchFrame = requestAnimationFrame(begin);
      return;
    }

    const settled = boxOf(panel);
    panel.classList.add("glitch-in");
    const scan = document.createElement("div");
    scan.className = "glitch-scan";
    scan.setAttribute("aria-hidden", "true");
    stage.append(scan);

    const ghosts = ["ghost-a", "ghost-b"].map((name) => {
      const ghost = panel.cloneNode(true);
      ghost.classList.add("glitch-ghost", name);
      ghost.classList.remove("glitch-in", "settle");
      ghost.removeAttribute("id");
      ghost.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      ghost.setAttribute("aria-hidden", "true");
      ghost.querySelectorAll("a, button, input, select, textarea").forEach((node) => {
        node.tabIndex = -1;
      });
      placeGhost(ghost, settled);
      stage.append(ghost);
      return ghost;
    });

    const started = performance.now();
    function tick(now) {
      if (run !== glitchRun) return;
      const live = {
        left: settled.left,
        top: settled.top,
        width: panel.offsetWidth,
        height: panel.offsetHeight,
      };
      ghosts.forEach((ghost) => placeGhost(ghost, live));
      const step = Math.floor((now - started) / 42);
      const top = (step * 17) % 68;
      const height = 8 + (step % 5) * 3;
      const tear = 5 + (step % 4) * 3;
      ghosts[0].style.clipPath = `inset(${top}% 0 ${Math.max(0, 100 - top - height)}% 0)`;
      ghosts[0].style.transform = `translate3d(${step % 2 ? tear : -tear}px, ${step % 2 ? -2 : 2}px, 0)`;
      ghosts[1].style.clipPath = `inset(${Math.max(0, top - 14)}% 0 ${Math.max(0, 76 - top)}% 0)`;
      ghosts[1].style.transform = `translate3d(${step % 2 ? -tear - 2 : tear}px, ${step % 3 ? 2 : -2}px, 0)`;
      scan.style.transform = `translate3d(0, ${live.top + ((step * 29) % Math.max(live.height, 1))}px, 0)`;
      if (now - started < 420) {
        glitchFrame = requestAnimationFrame(tick);
        return;
      }
      glitchFrame = 0;
      finish();
    }
    glitchFrame = requestAnimationFrame(tick);
  }

  glitchFrame = requestAnimationFrame(begin);
}
