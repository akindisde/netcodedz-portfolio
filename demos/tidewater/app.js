(function () {
  "use strict";

  var SAILINGS = {
    "Port Ellery": { to: "Skarna", dep: "22:30", checkin: "21:45", arr: "06:15", offset: 0 },
    "Skarna": { to: "Port Ellery", dep: "23:00", checkin: "22:15", arr: "06:45", offset: 30 }
  };
  // The ship alternates direction nightly; this night is known to sail from Port Ellery.
  var ANCHOR = Date.UTC(2026, 11, 22);
  var FARE = { foot: 34, car: 118, cabin: 65 };

  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toMin(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }
  function fromMin(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function dayIndex(d) { return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - ANCHOR) / 864e5); }
  function originFor(d) { return Math.abs(dayIndex(d)) % 2 === 0 ? "Port Ellery" : "Skarna"; }
  function longDate(d) { return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()]; }
  function shortDate(d) { return DAYS[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + MONTHS[d.getMonth()].slice(0, 3); }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  var now = new Date();
  // Before 07:00 the "night" still belongs to yesterday's sailing.
  var tonight = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() < 7 ? 1 : 0));
  var from = originFor(tonight);
  var s = SAILINGS[from];

  /* Tonight's status */
  var STATES = {
    running: {
      word: "is running.",
      detail: "Sailing as timetabled. Arrives " + s.to + " " + s.arr + " tomorrow."
    },
    delayed: {
      word: "is delayed.",
      detail: "Now leaving at " + fromMin(toMin(s.dep) + 70) + " to let the wind ease. Check-in now closes " + fromMin(toMin(s.checkin) + 70) + ". Expect to arrive about " + fromMin(toMin(s.arr) + 70) + "."
    },
    cancelled: {
      word: "is cancelled.",
      detail: "Southerly gale 8, severe gale 9 later. The ship stays in " + from + " tonight. Your booking moves to the next sailing, or ask us for a full refund. No fee either way."
    }
  };
  var requested = new URLSearchParams(location.search).get("status");
  var state = STATES[requested] ? requested : "running";

  var status = $("tonight");
  status.dataset.state = state;
  $("status-date").textContent = longDate(tonight);
  $("status-word").textContent = STATES[state].word;
  $("status-detail").textContent = STATES[state].detail;
  status.querySelector('[data-time="dep"]').textContent = s.dep;
  status.querySelector('[data-port="from"]').textContent = from;
  status.querySelector('[data-port="to"]').textContent = s.to;
  $("checkin-time").textContent = state === "delayed" ? fromMin(toMin(s.checkin) + 70) : s.checkin;
  if (state === "cancelled") {
    $("status-forecast").textContent = "Southerly gale 8, increasing severe gale 9 for a time. Very rough. Poor in rain.";
    $("checkin-time").parentNode.innerHTML = '<span class="pier__label">No check-in tonight</span> <span class="t">—</span>';
  }

  /* Timetable: the next seven nights */
  var rows = "";
  for (var i = 0; i < 7; i++) {
    var d = new Date(tonight.getFullYear(), tonight.getMonth(), tonight.getDate() + i);
    var o = originFor(d), x = SAILINGS[o];
    rows += "<tr" + (i === 0 ? ' aria-current="date"' : "") + '><th scope="row">' + shortDate(d) +
      '<span class="from">from ' + o + "</span></th><td>" + o + '</td><td class="t">' + x.checkin +
      '</td><td class="t">' + x.dep + '</td><td class="t">' + x.arr + "</td></tr>";
  }
  $("tt-body").innerHTML = rows;

  /* The course line follows tonight's direction */
  var course = $("course");
  var items = course.querySelectorAll("li");
  var start = toMin("21:45") + s.offset;
  Array.prototype.forEach.call(items, function (li) {
    var t = li.querySelector("time");
    var m = +li.dataset.min;
    if (li.classList.contains("course__long")) {
      t.textContent = fromMin(start + m) + " to " + fromMin(start + 480);
    } else {
      t.textContent = fromMin(start + m);
    }
    t.setAttribute("datetime", t.textContent.slice(0, 5));
  });
  if (from === "Skarna") {
    items[items.length - 1].querySelector("strong").textContent = "Alongside at Port Ellery";
    $("course-caption").innerHTML = '<span class="port">Skarna</span> <i>across the Sound by night to</i> <span class="port">Port Ellery</span>';
    document.querySelector("#night .lede").textContent = "Tonight's passage from Skarna, as the navigator plots it. From Port Ellery, everything happens 30 minutes earlier.";
  }

  if (state !== "cancelled") {
    var mins = now.getHours() * 60 + now.getMinutes();
    var since = mins - start;
    if (since < -720) since += 1440;
    if (since >= 0 && since <= 510) {
      var current = null;
      Array.prototype.forEach.call(items, function (li) { if (+li.dataset.min <= since) current = li; });
      if (current) {
        current.setAttribute("aria-current", "step");
        var nowP = $("course-now");
        nowP.textContent = "Now " + fromMin(mins) + ": " + current.querySelector("strong").textContent.toLowerCase() + ".";
        nowP.hidden = false;
      }
    }
  }

  /* Booking */
  var form = $("book-form");
  var date = $("date");
  var people = $("people");
  var submit = $("book-submit");
  var summary = $("summary-body");
  date.min = isoDate(tonight);

  function showError(input, msgEl, msg) {
    input.setAttribute("aria-invalid", "true");
    msgEl.textContent = msg;
    msgEl.hidden = false;
  }
  function clearError(input, msgEl) {
    input.removeAttribute("aria-invalid");
    msgEl.hidden = true;
    msgEl.textContent = "";
  }

  form.addEventListener("input", function (e) {
    if (e.target === date) clearError(date, $("date-error"));
    if (e.target === people) clearError(people, $("people-error"));
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    var data = new FormData(form);
    var origin = data.get("from");
    var picked = date.value ? new Date(date.value + "T12:00:00") : null;

    if (!picked) {
      showError(date, $("date-error"), "Choose the night you want to sail.");
      ok = false;
    } else if (picked < tonight) {
      showError(date, $("date-error"), "That night has passed. Choose tonight or a later night.");
      ok = false;
    } else if (originFor(picked) !== origin) {
      var alt = new Date(picked.getFullYear(), picked.getMonth(), picked.getDate() + 1);
      showError(date, $("date-error"), "The ship sails from " + originFor(picked) + " that night. From " + origin + ", try " + longDate(alt) + ".");
      ok = false;
    }
    var n = parseInt(people.value, 10);
    if (!(n >= 1 && n <= 9)) {
      showError(people, $("people-error"), "Enter between 1 and 9 passengers. For larger groups, book in two parts.");
      ok = false;
    }
    if (!ok) {
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    submit.textContent = "Checking space…";

    setTimeout(function () {
      var mode = data.get("mode");
      var cabin = data.get("cabin") === "on";
      var x = SAILINGS[origin];
      var lines = [];
      var total = 0;
      if (mode === "car") {
        lines.push(["Car and driver", FARE.car]);
        if (n > 1) lines.push([(n - 1) + " extra passenger" + (n > 2 ? "s" : ""), FARE.foot * (n - 1)]);
      } else {
        lines.push([n + " foot passenger" + (n > 1 ? "s" : ""), FARE.foot * n]);
      }
      if (cabin) lines.push(["Cabin (from)", FARE.cabin]);
      lines.forEach(function (l) { total += l[1]; });

      var html = '<div class="summary__result"><p><strong>Space available.</strong> ' + origin + " to " + x.to + ", " + longDate(picked) +
        ", departs " + x.dep + ", arrives " + x.arr + " next morning. Check-in closes " + x.checkin + ".</p><dl>";
      lines.forEach(function (l) { html += "<div><dt>" + l[0] + "</dt><dd>£" + l[1] + "</dd></div>"; });
      html += '<div class="total"><dt>Total</dt><dd>£' + total + "</dd></div></dl>" +
        '<p class="note">Payment is the next step. Nothing is charged until you confirm.</p></div>';
      summary.outerHTML = '<div id="summary-body">' + html + "</div>";
      summary = $("summary-body");

      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      submit.textContent = "Check space and price";
    }, 700);
  });
})();
