(function lightGrid() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) return;
  const size = 32;
  const pool = [];
  let last = "";

  function cell() {
    const node = document.createElement("i");
    node.className = "grid-light";
    node.setAttribute("aria-hidden", "true");
    document.body.append(node);
    return node;
  }

  document.addEventListener("pointermove", (event) => {
    if (reduce.matches) return;
    const x = Math.floor(event.clientX / size) * size;
    const y = Math.floor(event.clientY / size) * size;
    const key = x + ":" + y;
    if (key === last) return;
    last = key;
    const node = pool.length < 8 ? cell() : pool.shift();
    pool.push(node);
    node.classList.remove("on");
    node.style.left = x + "px";
    node.style.top = y + "px";
    requestAnimationFrame(() => node.classList.add("on"));
    window.clearTimeout(node._fade);
    node._fade = window.setTimeout(() => node.classList.remove("on"), 900);
  });
})();
