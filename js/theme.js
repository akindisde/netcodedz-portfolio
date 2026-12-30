const THEME_KEY = "portfolio-theme";
const SPREAD_MS = 480;
const SPIN_MS = 480;
const EASE_MOVE = "cubic-bezier(0.77, 0, 0.175, 1)";
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function assetRoot() {
  return location.pathname.includes("/admin/") ? "../" : "";
}

function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) icon.href = assetRoot() + (next === "dark" ? "assets/mark-reversed.svg" : "assets/mark-primary.svg");
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    const label = button.querySelector("[data-theme-label]");
    if (label) {
      const key = next === "dark" ? "themeLight" : "themeDark";
      label.textContent = typeof t === "function" ? t(key) : (key === "themeLight" ? "Light" : "Dark");
    }
  });
  document.dispatchEvent(new Event("themechange"));
}

applyTheme(readTheme());

function radiusFrom(x, y) {
  return Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
}

function spinMarks() {
  document.querySelectorAll(".brand .mark").forEach((mark) => {
    mark.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      { duration: SPIN_MS, easing: EASE_OUT }
    );
  });
}

async function chooseTheme(theme, origin) {
  const next = theme === "dark" ? "dark" : "light";
  if (next === readTheme() && document.documentElement.dataset.theme === next) return;
  try { localStorage.setItem(THEME_KEY, next); } catch { /* The page still switches. */ }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !origin || typeof document.startViewTransition !== "function") {
    if (!reduce) spinMarks();
    applyTheme(next);
    return;
  }
  const x = origin.x;
  const y = origin.y;
  const radius = radiusFrom(x, y);
  const transition = document.startViewTransition(() => applyTheme(next));
  await transition.ready;
  const spread = document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: SPREAD_MS, easing: EASE_MOVE, pseudoElement: "::view-transition-new(root)" }
  );
  const spin = document.documentElement.animate(
    { transform: ["rotate(0deg)", "rotate(360deg)"] },
    { duration: SPIN_MS, easing: EASE_OUT, pseudoElement: "::view-transition-new(studio-mark)" }
  );
  document.documentElement.animate(
    { transform: ["rotate(0deg)", "rotate(360deg)"] },
    { duration: SPIN_MS, easing: EASE_OUT, pseudoElement: "::view-transition-old(studio-mark)" }
  );
  await Promise.all([spread.finished, spin.finished, transition.finished]);
}

function bindTheme() {
  applyTheme(readTheme());
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.busy === "1") return;
      const box = button.getBoundingClientRect();
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      button.dataset.busy = "1";
      chooseTheme(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
        .catch(() => applyTheme(next))
        .finally(() => { button.dataset.busy = "0"; });
    });
  });
}

document.addEventListener("DOMContentLoaded", bindTheme);
