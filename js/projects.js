const rail = document.querySelector("#rail");
const cats = document.querySelector("#cats");
const stage = document.querySelector("#stage");
const detail = document.querySelector("#detail");
const categories = [
  { id: "web", label: "catWeb" },
  { id: "network", label: "catNetwork" },
  { id: "ai", label: "catAi" },
];
let motion = null;
let projects = [];
let active = "web";

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function isPublicProject(project) {
  const id = text(project.id).toLowerCase();
  const kind = text(project.kind).toLowerCase();
  const name = text(project.name).toLowerCase();
  if (project.listed === false) return false;
  return !id.includes("bootcamp") && !name.includes("bootcamp") && kind !== "training";
}

function tagsOf(project) {
  const list = el("ul", "tags");
  const tags = Array.isArray(project.tags) ? project.tags : [];
  const localized = project.i18n && project.i18n[currentLang()] && project.i18n[currentLang()].tags;
  const shown = Array.isArray(localized) ? localized : tags;
  for (const tag of shown) list.append(el("li", "", text(tag)));
  if (project.demo && !shown.includes(t("demo")) && !shown.includes("Demo")) list.append(el("li", "", t("demo")));
  return list;
}

function shotsOf(project) {
  const paths = Array.isArray(project.showcase) ? project.showcase : [];
  const list = paths.map(safeSrc).filter(Boolean);
  const fallback = safeSrc(project.image) || safeSrc(project.cover);
  if (!list.length && fallback) list.push(fallback);
  return list;
}

function face(project) {
  const wrap = el("div", "face");
  const shots = shotsOf(project);
  if (shots.length) {
    const box = el("div", "preview-box");
    const image = document.createElement("img");
    image.src = shots[0];
    image.alt = "";
    image.decoding = "async";
    box.append(image);
    wrap.append(box);
  }
  const plate = el("div", "brand-plate");
  if (project.ground) plate.style.background = project.ground;
  if (project.ink) plate.style.color = project.ink;
  const logo = safeSrc(project.logo);
  if (logo) {
    const image = document.createElement("img");
    image.className = "logo";
    image.src = logo;
    image.alt = "";
    plate.append(image);
  }
  plate.append(el("strong", "mark-name", text(project.name)));
  plate.append(el("span", "slogan", loc(project, "slogan") || loc(project, "does")));
  wrap.append(plate);
  wrap.append(el("p", "info", loc(project, "summary") || loc(project, "problem") || loc(project, "does")));
  wrap.append(tagsOf(project));
  wrap.append(el("span", "click-me", t("clickMe")));
  return wrap;
}

function visitBlock(project) {
  const site = safeHref(project.href);
  const repo = safeHref(project.repo);
  if (!site && !repo) return null;
  const wrap = el("div", "visit-row");
  if (site) {
    const link = el("a", "visit", t("visit"));
    link.href = site;
    wrap.append(link);
  } else {
    const link = el("a", "visit", t("repo"));
    link.href = repo;
    link.rel = "noopener noreferrer";
    wrap.append(link);
  }
  return wrap;
}

function openDetail(project) {
  if (motion) motion.pause();
  detail.replaceChildren();
  detail.classList.remove("person-detail");
  const copy = el("div", "copy");
  const logo = safeSrc(project.logo);
  if (logo) {
    const image = document.createElement("img");
    image.className = "logo";
    image.src = logo;
    image.alt = "";
    copy.append(image);
  }
  copy.append(el("h2", "", text(project.name)));
  copy.append(el("p", "slogan", loc(project, "slogan") || loc(project, "does")));
  copy.append(tagsOf(project));
  copy.append(el("p", "", loc(project, "problem")));
  if (loc(project, "cta")) copy.append(el("p", "cta-line", loc(project, "cta")));
  const visit = visitBlock(project);
  if (visit) copy.append(visit);
  copy.append(el("p", "built", t("built")));
  const close = el("button", "close", t("close"));
  close.type = "button";
  close.addEventListener("click", closeDetail);
  copy.append(close);
  detail.append(copy);

  const shots = el("div", "showcase");
  const list = shotsOf(project);
  for (const src of list) {
    const figure = el("figure", "window");
    const image = document.createElement("img");
    image.src = src;
    image.alt = `${text(project.name)} preview`;
    image.decoding = "async";
    image.addEventListener("load", () => {
      if (image.naturalHeight > image.naturalWidth * 1.35) {
        figure.remove();
        if (shots._loop) shots._loop.syncFit();
      }
    });
    figure.append(image);
    shots.append(figure);
  }
  detail.append(shots);
  if (shots._loop) shots._loop.destroy();
  const previewSpeed = Number(window.portfolioSettings && window.portfolioSettings.previewSpeed);
  shots._loop = loopViewport(shots, { speed: Number.isFinite(previewSpeed) ? previewSpeed : 0.42, center: true, wheel: true });
  shots._loop.pause();
  glitchOpen(stage, detail, () => {
    if (shots._loop && !stage.hidden) {
      shots._loop.recenter();
      shots._loop.resume();
    }
  });
  close.focus();
}

function closeDetail() {
  const shots = detail.querySelector(".showcase");
  if (shots && shots._loop) shots._loop.destroy();
  glitchStop(stage);
  stage.classList.remove("open");
  stage.hidden = true;
  if (motion) motion.resume();
}

function renderCats() {
  cats.replaceChildren();
  for (const category of categories) {
    const button = el("button", category.id === active ? "on" : "", t(category.label));
    button.type = "button";
    button.addEventListener("click", () => {
      active = category.id;
      renderCats();
      renderRail();
    });
    cats.append(button);
  }
}

function renderRail() {
  rail.replaceChildren();
  const shown = projects.filter((project) => (project.category || "web") === active);
  if (!shown.length) {
    if (motion) motion.destroy();
    motion = null;
    rail.classList.add("is-centered");
    rail.append(el("p", "empty", t("emptyProjects")));
    return;
  }
  rail.classList.remove("is-centered");
  for (const project of shown) {
    const card = el("button", "card project-card");
    card.type = "button";
    card.dataset.id = text(project.id);
    card.append(face(project));
    rail.append(card);
  }
  if (motion) motion.syncFit();
  else {
    const projectSpeed = Number(window.portfolioSettings && window.portfolioSettings.projectSpeed);
    motion = railMotion(rail, { fit: true, speed: Number.isFinite(projectSpeed) ? projectSpeed : 0.34 });
  }
}

let hoverTimer = 0;
let hoverCard = null;
let previewTimer = 0;

function stopPreview() {
  window.clearTimeout(hoverTimer);
  window.clearInterval(previewTimer);
  if (hoverCard) {
    const image = hoverCard.querySelector(".preview-box img");
    const project = projects.find((item) => text(item.id) === hoverCard.dataset.id);
    const shots = project ? shotsOf(project) : [];
    if (image && shots[0]) image.src = shots[0];
    hoverCard.classList.remove("is-previewing");
  }
  hoverCard = null;
}

rail.addEventListener("pointerover", (event) => {
  const card = event.target.closest(".project-card");
  if (!card || card === hoverCard || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  stopPreview();
  hoverCard = card;
  hoverTimer = window.setTimeout(() => {
    const project = projects.find((item) => text(item.id) === card.dataset.id);
    const shots = project ? shotsOf(project) : [];
    const image = card.querySelector(".preview-box img");
    if (!image || shots.length < 2) return;
    let index = 0;
    card.classList.add("is-previewing");
    previewTimer = window.setInterval(() => {
      index = (index + 1) % shots.length;
      image.src = shots[index];
    }, 1400);
  }, 700);
});
rail.addEventListener("pointerout", (event) => {
  const card = event.target.closest(".project-card");
  if (!card || card.contains(event.relatedTarget)) return;
  if (hoverCard === card) stopPreview();
});
rail.addEventListener("click", (event) => {
  const card = event.target.closest(".project-card") || (motion && motion.pressed());
  if (!card || !card.classList.contains("project-card") || (motion && motion.dragged())) return;
  const project = projects.find((item) => text(item.id) === card.dataset.id);
  if (project) openDetail(project);
});

stage.addEventListener("click", (event) => {
  if (event.target === stage) closeDetail();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDetail();
  const delta = document.documentElement.dir === "rtl" ? -420 : 420;
  if (motion && event.key === "ArrowRight") motion.nudge(delta);
  if (motion && event.key === "ArrowLeft") motion.nudge(-delta);
});

loadSite().then(({ data }) => {
  window.portfolioSettings = data.settings || {};
  projects = (data.projects || []).filter(isPublicProject);
  renderCats();
  renderRail();
}).catch((error) => {
  rail.append(el("p", "", error.message));
});
