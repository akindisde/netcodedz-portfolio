const DRAFT_KEY = "portfolio-draft";

function text(value) {
  return value == null ? "" : String(value);
}

function safeSrc(value) {
  const src = text(value).trim();
  return /^assets\/[A-Za-z0-9._\-/]+$/.test(src) && !src.includes("..") ? src : "";
}

function safeHref(value) {
  const href = text(value).trim();
  if (/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/.test(href) && !href.includes("..")) return href;
  if (/^demos\/[a-z0-9-]+\/$/.test(href)) return href;
  return "";
}

function currentLang() {
  const lang = document.documentElement.lang || "en";
  if (lang.startsWith("ar")) return "ar";
  if (lang.startsWith("fr")) return "fr";
  return "en";
}

function loc(record, key) {
  if (!record) return "";
  const pack = record.i18n && record.i18n[currentLang()];
  if (pack && pack[key]) return text(pack[key]);
  return text(record[key]);
}

function thumbOf(project) {
  const lang = currentLang();
  const pack = project.thumbnails || {};
  return safeSrc(pack[lang]) || safeSrc(pack.en) || safeSrc(project.thumbnail) || safeSrc(project.cover);
}

async function loadSite() {
  const wantsDraft = new URLSearchParams(location.search).get("draft") === "1";
  if (wantsDraft) {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (draft && typeof draft === "object") return { data: draft, draft: true };
    } catch {
      // Fall through to the published file.
    }
  }
  const response = await fetch("data/site.json");
  if (!response.ok) throw new Error("The portfolio file could not be read.");
  return { data: await response.json(), draft: false };
}
