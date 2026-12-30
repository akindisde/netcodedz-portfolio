const casesRoot = document.querySelector("#cases");
const teamRoot = document.querySelector("#team-list");
const dialog = document.querySelector("#case-dialog");
const caseBody = document.querySelector("#case-body");
const DRAFT_KEY = "portfolio-draft";

function text(value) {
  return value == null ? "" : String(value);
}

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function safeSrc(value) {
  const src = text(value).trim();
  return /^assets\/[A-Za-z0-9._\-/]+$/.test(src) && !src.includes("..") ? src : "";
}

function safeHref(value) {
  const href = text(value).trim();
  if (!href) return "";
  if (href.startsWith("#") || href.startsWith("./") || (href.startsWith("/") && !href.startsWith("//"))) return href;
  if (/^https:\/\/[^\s]+$/i.test(href)) return href;
  return "";
}

function paint(node, project) {
  node.style.setProperty("--case-ground", text(project.ground) || "#f7f4ee");
  node.style.setProperty("--case-ink", text(project.ink) || "#171614");
  node.style.setProperty("--case-accent", text(project.accent) || "transparent");
}

function render(data) {
  const site = data.site || {};
  if (site.line) document.querySelector("#hero-line").textContent = text(site.line);
  if (site.headline) document.querySelector("#hero-title").textContent = text(site.headline);
  if (site.problem) document.querySelector("#hero-problem").textContent = text(site.problem);
  const cta = document.querySelector("#hero-cta");
  cta.textContent = text(site.cta) || "See the work";
  if (site.name) document.title = site.name;
  if (site.line) document.querySelector("#foot-line").textContent = `${text(site.name) || "NetCodeDZ"}. ${text(site.line)}`;

  const contact = document.querySelector("#contact-line");
  contact.textContent = site.email ? text(site.email) : "";

  casesRoot.replaceChildren();
  const projects = data.projects || [];
  if (!projects.length) {
    casesRoot.append(el("p", "noscript", "No projects yet."));
  }
  for (const project of projects) {
    const article = el("article", "case");
    paint(article, project);

    const copy = el("div");
    copy.append(el("p", "kind", project.demo ? `${text(project.kind)} · demo` : text(project.kind)));
    copy.append(el("h3", "", text(project.name)));
    copy.append(el("p", "problem", text(project.problem)));
    const open = el("button", "case-open", text(project.cta) || "Open the case");
    open.type = "button";
    open.addEventListener("click", () => openCase(project));
    copy.append(open);

    const cover = safeSrc(project.cover);
    if (cover) {
      const image = document.createElement("img");
      image.src = cover;
      image.alt = `${text(project.name) || "Project"} cover`;
      image.width = 1080;
      image.height = 1350;
      article.append(copy, image);
    } else {
      article.append(copy);
    }
    casesRoot.append(article);
  }

  teamRoot.replaceChildren();
  const team = data.team || [];
  if (!team.length) {
    teamRoot.append(el("li", "person", "No team members yet."));
  }
  for (const person of team) {
    const item = el("li", "person");
    const photo = safeSrc(person.photo);
    const title = person.name ? text(person.name) : text(person.role);
    if (photo) {
      const image = document.createElement("img");
      image.className = "photo";
      image.src = photo;
      image.alt = title;
      item.append(image);
    }
    item.append(el("h3", "", title));
    if (person.name) item.append(el("p", "", text(person.role)));
    if (person.bio) item.append(el("p", "", text(person.bio)));
    teamRoot.append(item);
  }
}

function openCase(project) {
  paint(dialog, project);
  caseBody.replaceChildren();
  caseBody.append(el("p", "kind", project.demo ? `${text(project.kind)} · demo` : text(project.kind)));
  const title = el("h2", "", text(project.name));
  title.id = "case-title";
  caseBody.append(title);
  caseBody.append(el("p", "", text(project.problem)));
  if (project.summary) caseBody.append(el("p", "", text(project.summary)));
  const cover = safeSrc(project.cover);
  if (cover) {
    const image = document.createElement("img");
    image.src = cover;
    image.alt = `${text(project.name) || "Project"} cover`;
    caseBody.append(image);
  }
  if (project.cta) caseBody.append(el("p", "", text(project.cta)));
  caseBody.append(el("p", "built", "Built by NetCodeDZ"));
  const href = safeHref(project.href);
  if (href) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = "Open the project";
    link.rel = "noopener noreferrer";
    caseBody.append(link);
  }
  dialog.showModal();
}

function load() {
  const wantsDraft = new URLSearchParams(location.search).get("draft") === "1";
  if (wantsDraft) {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (draft && typeof draft === "object") {
        document.querySelector("#draft-banner").hidden = false;
        render(draft);
        return;
      }
    } catch {
      // Fall through to the published file.
    }
  }
  fetch("data/site.json")
    .then((response) => {
      if (!response.ok) throw new Error("The portfolio file could not be read.");
      return response.json();
    })
    .then(render)
    .catch((error) => {
      casesRoot.replaceChildren(el("p", "noscript", error.message));
    });
}

load();
