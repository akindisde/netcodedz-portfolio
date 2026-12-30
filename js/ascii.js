(function cipherField() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const field = document.createElement("pre");
  field.className = "ascii-field";
  field.setAttribute("aria-hidden", "true");
  const live = document.createElement("p");
  live.className = "ascii-live";
  live.setAttribute("aria-hidden", "true");
  document.body.prepend(field);
  document.body.prepend(live);

  const phrases = [
    "NETCODEDZ",
    "NETWORKS SOFTWARE AND AI",
    "ONE TEAM FOR THE WHOLE PATH",
    "TIMEKEEP  NUMIDIA  BRINDLE",
    "KOTOBUKI  TIDEWATER",
  ];
  const cipher = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+-/";
  let phraseIndex = 0;
  let revealed = 0;
  let phase = "decrypt";
  let hold = 0;

  function scramble(text, amount) {
    return text.split("").map((char, index) => {
      if (char === " ") return " ";
      if (index < amount) return char;
      return cipher[(char.charCodeAt(0) + index + phraseIndex) % cipher.length];
    }).join("");
  }

  function current() {
    const phrase = phrases[phraseIndex];
    if (reduce.matches || phase === "plain") return phrase;
    if (phase === "decrypt") return scramble(phrase, revealed);
    return scramble(phrase, phrase.length - revealed);
  }

  function paint() {
    const cols = Math.max(24, Math.floor(window.innerWidth / 11));
    const rows = Math.max(4, Math.floor(window.innerHeight / 46));
    const lines = [];
    for (let row = 0; row < rows; row += 1) {
      const phrase = phrases[row % phrases.length];
      const shown = reduce.matches ? phrase : scramble(phrase, 0);
      let line = "";
      while (line.length < cols) line += `${shown}    `;
      lines.push(line.slice(0, cols));
    }
    field.textContent = lines.join("\n");
    live.textContent = current();
  }

  function tick() {
    if (reduce.matches) return;
    const phrase = phrases[phraseIndex];
    if (phase === "decrypt") {
      revealed += 1;
      if (revealed >= phrase.length) {
        phase = "plain";
        hold = 8;
      }
    } else if (phase === "plain") {
      hold -= 1;
      if (hold <= 0) {
        phase = "encrypt";
        revealed = 0;
      }
    } else {
      revealed += 1;
      if (revealed >= phrase.length) {
        phraseIndex = (phraseIndex + 1) % phrases.length;
        phase = "decrypt";
        revealed = 0;
      }
    }
    paint();
  }

  paint();
  if (!reduce.matches) window.setInterval(tick, 160);
  window.addEventListener("resize", paint);
  reduce.addEventListener("change", paint);
})();
