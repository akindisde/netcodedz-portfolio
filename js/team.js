const rail = document.querySelector("#rail");

const ICONS = {
  github: "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.5 9.5 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.3.2 2.3.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z",
  linkedin: "M6.5 9H4v11h2.5V9zM5.2 4A1.6 1.6 0 1 0 5.2 7.2 1.6 1.6 0 0 0 5.2 4zM20 20h-2.5v-5.6c0-1.8-.6-2.4-1.7-2.4-1.2 0-1.8.8-1.8 2.4V20H11.5V9H14v1.4c.5-.9 1.6-1.7 3.2-1.7 2.3 0 3.8 1.4 3.8 4.4V20z",
  instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm8 2H8a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3zm-4 3.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 2A1.8 1.8 0 1 0 13.8 12 1.8 1.8 0 0 0 12 10.2zM17.2 6.6a1 1 0 1 1-1 1 1 1 0 0 1 1-1z",
  facebook: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z",
  x: "M4 4h4.2l4 5.6L16.8 4H20l-6.2 7.4L20 20h-4.2l-4.3-6L7.2 20H4l6.6-7.8L4 4z",
  website: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2c1.2 0 2.4 1.6 3 4H9c.6-2.4 1.8-4 3-4zM5.2 11h3.1c-.1.6-.2 1.3-.2 2s.1 1.4.2 2H5.2A7 7 0 0 1 5 12c0-.3 0-.7.2-1zm1.3 6h2.7c.4 1.5 1 2.7 1.7 3.4A7 7 0 0 1 6.5 17zM12 19c-1.2 0-2.4-1.6-3-4h6c-.6 2.4-1.8 4-3 4zm3.1-2h2.7a7 7 0 0 1-4.4 3.4c.7-.7 1.3-1.9 1.7-3.4zM18.8 15h-3.1c.1-.6.2-1.3.2-2s-.1-1.4-.2-2h3.1c.1.3.2.7.2 1s-.1.7-.2 1zM15.1 9h2.7a7 7 0 0 0-4.4-3.4c.7.7 1.3 1.9 1.7 3.4zM9 9H6.5A7 7 0 0 1 10.9 5.6C10.2 6.3 9.6 7.5 9 9z",
  email: "M4 6h16v12H4V6zm2 2 6 4 6-4H6zm12 8V10.2l-6 4-6-4V16h12z",
};

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function socialHref(value) {
  const href = text(value).trim();
  if (/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/.test(href) && !href.includes("..")) return href;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href)) return href;
  return "";
}

function iconSvg(name) {
  const path = ICONS[name] || ICONS.website;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
  shape.setAttribute("d", path);
  shape.setAttribute("fill", "currentColor");
  svg.append(shape);
  return svg;
}

const stage = document.querySelector("#stage");
const detail = document.querySelector("#detail");
let motion = null;
let people = [];

function socialsOf(person) {
  const socials = Array.isArray(person.socials) ? person.socials : [];
  const links = socials.map((item) => ({ icon: text(item.icon), href: socialHref(item.url) })).filter((item) => item.href);
  if (!links.length) return null;
  const row = el("p", "socials");
  for (const item of links) {
    const link = document.createElement("a");
    link.href = item.href;
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", item.icon || "website");
    link.append(iconSvg(item.icon));
    row.append(link);
  }
  return row;
}

function closeDetail() {
  glitchStop(stage);
  stage.classList.remove("open");
  stage.hidden = true;
  if (motion) motion.resume();
}

function openPerson(person) {
  if (motion) motion.pause();
  detail.replaceChildren();
  detail.classList.add("person-detail");
  const copy = el("div", "copy");
  const photo = safeSrc(person.photo);
  const title = person.name ? text(person.name) : loc(person, "role");
  if (photo) {
    const image = document.createElement("img");
    image.className = "thumb";
    image.src = photo;
    image.alt = title;
    copy.append(image);
  }
  copy.append(el("h2", "", title));
  if (person.name) copy.append(el("p", "", loc(person, "role")));
  const desc = loc(person, "desc") || loc(person, "bio");
  if (desc) copy.append(el("p", "", desc));
  const tags = (person.i18n && person.i18n[currentLang()] && person.i18n[currentLang()].tags) || person.tags;
  if (Array.isArray(tags) && tags.length) {
    const list = el("ul", "tags");
    for (const tag of tags) list.append(el("li", "", text(tag)));
    copy.append(list);
  }
  const socials = socialsOf(person);
  if (socials) copy.append(socials);
  const close = el("button", "close", t("close"));
  close.type = "button";
  close.addEventListener("click", closeDetail);
  copy.append(close);
  detail.append(copy);
  glitchOpen(stage, detail);
  close.focus();
}

loadSite().then(({ data }) => {
  window.portfolioSettings = data.settings || {};
  people = (data.team || []).filter((person) => person.listed !== false);
  if (!people.length) {
    rail.append(el("p", "empty", t("emptyTeam")));
    return;
  }
  people.forEach((person, index) => {
    const card = el("article", "card person-card");
    card.dataset.index = String(index);
    card.tabIndex = 0;
    const photo = safeSrc(person.photo);
    const title = person.name ? text(person.name) : loc(person, "role");
    if (photo) {
      const image = document.createElement("img");
      image.className = "thumb";
      image.src = photo;
      image.alt = title;
      card.append(image);
    }
    card.append(el("h2", "", title));
    if (person.name) card.append(el("p", "", loc(person, "role")));
    const desc = loc(person, "desc") || loc(person, "bio");
    if (desc) card.append(el("p", "", desc));
    const tags = (person.i18n && person.i18n[currentLang()] && person.i18n[currentLang()].tags) || person.tags;
    if (Array.isArray(tags) && tags.length) {
      const list = el("ul", "tags");
      for (const tag of tags) list.append(el("li", "", text(tag)));
      card.append(list);
    }
    const socials = socialsOf(person);
    if (socials) card.append(socials);
    rail.append(card);
  });
  const teamSpeed = Number(window.portfolioSettings && window.portfolioSettings.teamSpeed);
  motion = railMotion(rail, { fit: true, speed: Number.isFinite(teamSpeed) ? teamSpeed : 0.34 });
  rail.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    const card = event.target.closest(".person-card") || (motion && motion.pressed());
    if (!card || !card.classList.contains("person-card") || (motion && motion.dragged())) return;
    const person = people[Number(card.dataset.index)];
    if (person) openPerson(person);
  });
  rail.addEventListener("keydown", (event) => {
    const delta = document.documentElement.dir === "rtl" ? -420 : 420;
    if (event.key === "ArrowRight") motion.nudge(delta);
    if (event.key === "ArrowLeft") motion.nudge(-delta);
    if (event.key === "Enter" || event.key === " ") {
      const card = event.target.closest(".person-card");
      if (!card) return;
      event.preventDefault();
      const person = people[Number(card.dataset.index)];
      if (person) openPerson(person);
    }
  });
  stage.addEventListener("click", (event) => {
    if (event.target === stage) closeDetail();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDetail();
  });
}).catch((error) => {
  rail.append(el("p", "", error.message));
});
