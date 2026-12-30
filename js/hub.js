loadSite().then(({ data, draft }) => {
  if (draft) document.querySelector("#draft-banner").hidden = false;
  const line = loc(data.site, "line");
  if (line) document.querySelector("#hero-line").textContent = line;
  if (data.site && data.site.name) document.title = data.site.name;
}).catch(() => {});
