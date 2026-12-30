(() => {
  "use strict";

  // Opening times in minutes after midnight, keyed by day (0 = Sunday).
  const HOURS = {
    0: null,
    1: [480, 1140],
    2: [480, 1140],
    3: [480, 1140],
    4: [480, 1140],
    5: [480, 1140],
    6: [540, 780],
  };
  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const CLOSING_SOON = 30;

  const clock = (mins) => `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;

  // Preview another time with ?at=Sun-22:30 (useful for checking the closed card).
  function sheffieldNow() {
    const preview = new URLSearchParams(location.search).get("at");
    const match = preview && /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)-(\d{1,2}):(\d{2})$/.exec(preview);
    if (match) {
      return { day: DAY_INDEX[match[1]], mins: Number(match[2]) * 60 + Number(match[3]) };
    }
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/London",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(new Date())
        .map((p) => [p.type, p.value])
    );
    return { day: DAY_INDEX[parts.weekday], mins: Number(parts.hour) * 60 + Number(parts.minute) };
  }

  function nextOpening(day, mins) {
    const today = HOURS[day];
    if (today && mins < today[0]) return `Opens today at ${clock(today[0])}`;
    for (let i = 1; i <= 7; i += 1) {
      const d = (day + i) % 7;
      if (HOURS[d]) {
        const when = i === 1 ? "tomorrow" : DAY_NAMES[d];
        return `Opens ${when} at ${clock(HOURS[d][0])}`;
      }
    }
    return "";
  }

  function describe({ day, mins }) {
    const today = HOURS[day];
    if (today && mins >= today[0] && mins < today[1]) {
      const left = today[1] - mins;
      if (left <= CLOSING_SOON) {
        return { state: "soon", status: "Closing soon", detail: `Closes at ${clock(today[1])}. Ring now if it can’t wait.` };
      }
      return { state: "open", status: "Open now", detail: `Closes today at ${clock(today[1])}` };
    }
    return { state: "closed", status: "Closed", detail: nextOpening(day, mins) };
  }

  const card = document.querySelector(".doorcard");
  const statusEl = document.querySelector("[data-status]");
  const detailEl = document.querySelector("[data-detail]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function markToday(day) {
    document.querySelectorAll("[data-hours] .hours__row").forEach((row) => {
      const isToday = Number(row.dataset.days) === day;
      row.classList.toggle("is-today", isToday);
      const tag = row.querySelector(".hours__today");
      if (isToday && !tag) {
        const label = document.createElement("span");
        label.className = "hours__today";
        label.textContent = "Today";
        row.querySelector("dt").append(" ", label);
      } else if (!isToday && tag) {
        tag.remove();
      }
    });
  }

  function updateDoorCard(first) {
    if (!card) return;
    const now = sheffieldNow();
    const info = describe(now);
    const changed = card.dataset.state !== info.state;
    card.dataset.state = info.state;
    statusEl.textContent = info.status;
    detailEl.textContent = info.detail;
    markToday(now.day);
    if ((first || changed) && !reduceMotion.matches) {
      card.classList.remove("is-swinging");
      void card.offsetWidth;
      card.classList.add("is-swinging");
    }
  }

  if (card) {
    card.addEventListener("animationend", () => card.classList.remove("is-swinging"));
    updateDoorCard(true);
    setInterval(() => updateDoorCard(false), 60 * 1000);
  }

  // Booking request form

  const form = document.querySelector("[data-booking]");
  if (!form) return;

  const summary = form.querySelector("[data-summary]");
  const summaryList = form.querySelector("[data-summary-list]");
  const submit = form.querySelector("[data-submit]");
  const result = form.querySelector("[data-result]");

  const checks = [
    {
      name: "petName",
      target: "pet-name",
      errorId: "pet-name-error",
      test: (f) => f.petName.value.trim() !== "",
      message: "Enter your pet’s name",
    },
    {
      name: "species",
      target: "species-first",
      errorId: "species-error",
      test: (f) => Boolean(f.querySelector("input[name='species']:checked")),
      message: "Choose the type of animal",
    },
    {
      name: "reason",
      target: "reason",
      errorId: "reason-error",
      test: (f) => f.reason.value !== "",
      message: "Choose what the visit is for",
    },
    {
      name: "ownerName",
      target: "owner-name",
      errorId: "owner-name-error",
      test: (f) => f.ownerName.value.trim() !== "",
      message: "Enter your name",
    },
    {
      name: "phone",
      target: "phone",
      errorId: "phone-error",
      test: (f) => /^(?:0|\+44)\d{9,10}$/.test(f.phone.value.replace(/[\s()-]/g, "")),
      message: "Enter a UK phone number, like 07700 900123 or 0114 496 0114",
    },
  ];

  const firstSpecies = form.querySelector("input[name='species']");
  firstSpecies.id = "species-first";

  function setFieldError(check, message) {
    const error = document.getElementById(check.errorId);
    const field = check.name === "species" ? null : form.elements[check.name];
    if (message) {
      error.textContent = message;
      error.hidden = false;
      if (field) field.setAttribute("aria-invalid", "true");
      else form.querySelector(".choices").classList.add("is-invalid");
    } else {
      error.textContent = "";
      error.hidden = true;
      if (field) field.removeAttribute("aria-invalid");
      else form.querySelector(".choices").classList.remove("is-invalid");
    }
  }

  function validate() {
    const failed = [];
    checks.forEach((check) => {
      const ok = check.test(form);
      setFieldError(check, ok ? "" : check.message);
      if (!ok) failed.push(check);
    });
    return failed;
  }

  function showSummary(failed) {
    summaryList.replaceChildren(
      ...failed.map((check) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${check.target}`;
        a.textContent = check.message;
        a.addEventListener("click", (event) => {
          event.preventDefault();
          document.getElementById(check.target).focus();
        });
        li.append(a);
        return li;
      })
    );
    summary.hidden = false;
    summary.focus();
  }

  function setLoading(isLoading) {
    submit.disabled = isLoading;
    submit.classList.toggle("is-loading", isLoading);
    submit.setAttribute("aria-busy", String(isLoading));
    submit.textContent = isLoading ? "Sending your request…" : "Request appointment";
  }

  function showResult(kind, heading, text) {
    result.hidden = false;
    result.classList.toggle("is-error", kind === "error");
    result.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = heading;
    const p = document.createElement("p");
    p.textContent = text;
    result.append(strong, p);
  }

  checks.forEach((check) => {
    const el = check.name === "species" ? form.querySelector(".choices") : form.elements[check.name];
    el.addEventListener("change", () => {
      if (!document.getElementById(check.errorId).hidden && check.test(form)) setFieldError(check, "");
    });
  });

  // No booking system is connected yet, so the request is held locally and
  // the practice is expected to wire this to its own inbox.
  function sendRequest(data) {
    return new Promise((resolve, reject) => {
      setTimeout(() => (navigator.onLine === false ? reject(new Error("offline")) : resolve(data)), 900);
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    result.hidden = true;
    const failed = validate();
    if (failed.length) {
      showSummary(failed);
      return;
    }
    summary.hidden = true;
    setLoading(true);
    const data = Object.fromEntries(new FormData(form));
    try {
      await sendRequest(data);
      showResult(
        "success",
        `Thanks, ${data.ownerName.trim()}. We’ve got your request for ${data.petName.trim()}.`,
        `We’ll ring you on ${data.phone.trim()} to agree a time. If we haven’t called by the end of the next opening day, please ring 0114 496 0114.`
      );
      form.reset();
    } catch {
      showResult(
        "error",
        "Your request didn’t send.",
        "Check your internet connection and press “Request appointment” again, or ring us on 0114 496 0114."
      );
    } finally {
      setLoading(false);
      result.focus?.();
    }
  });
})();
