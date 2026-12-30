loadSite().then(({ data }) => {
  const email = data.site && data.site.email;
  const line = document.querySelector("#contact-line");
  if (!email) {
    line.hidden = true;
    line.textContent = "";
    return;
  }
  line.hidden = false;
  line.textContent = email;
}).catch(() => {});
