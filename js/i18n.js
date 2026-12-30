const LANG_KEY = "portfolio-lang";
let COPY = null;

function readLang() {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === "fr" || saved === "ar" || saved === "en") return saved;
  return "en";
}

function t(key) {
  const lang = readLang();
  if (COPY && COPY[lang] && COPY[lang][key]) return COPY[lang][key];
  const pack = UI[lang] || UI.en;
  return pack[key] || UI.en[key] || "";
}

function applyLang() {
  const lang = readLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", button.getAttribute("data-lang") === lang ? "true" : "false");
  });
}

function setLang(lang) {
  if (lang !== "en" && lang !== "fr" && lang !== "ar") return;
  localStorage.setItem(LANG_KEY, lang);
  location.reload();
}

async function loadCopy() {
  const wantsDraft = new URLSearchParams(location.search).get("draft") === "1";
  if (wantsDraft) {
    try {
      const draft = JSON.parse(localStorage.getItem("portfolio-draft") || "null");
      if (draft && draft.copy) {
        COPY = draft.copy;
        return;
      }
    } catch {
      // Use the published file.
    }
  }
  try {
    const response = await fetch("data/site.json");
    if (!response.ok) return;
    const data = await response.json();
    if (data.copy) COPY = data.copy;
  } catch {
    // Keep the built-in copy.
  }
}

document.documentElement.lang = readLang();
document.documentElement.dir = readLang() === "ar" ? "rtl" : "ltr";

function showDraftBanner() {
  const banner = document.querySelector("#draft-banner");
  if (!banner || new URLSearchParams(location.search).get("draft") !== "1") return;
  try {
    const draft = JSON.parse(localStorage.getItem("portfolio-draft") || "null");
    if (draft && typeof draft === "object") banner.hidden = false;
  } catch {
    // Leave the published page unmarked.
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyLang();
  showDraftBanner();
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => setLang(button.getAttribute("data-lang")));
  });
  loadCopy().then(applyLang);
});
