// Rlino Photo — Christmas mini shoot booking (temporary page)
(function () {
  // ---- Settings ---------------------------------------------------------
  var YEAR = 2026, MONTH = 12;            // December 2026
  var FIRST_DAY = 1, LAST_DAY = 22;       // 1 – 22 December
  var START_HOUR = 10, END_HOUR = 17;     // 10:00 – 17:00
  var SLOT_MINUTES = 30;                  // length of one time block

  // Mark time blocks as taken (they show as unavailable). Format: "YYYY-MM-DD": ["10:00", "10:30"]
  var TAKEN = {
    "2026-12-13": ["16:30"],
    "2026-12-19": ["11:00"],
    "2026-12-20": ["15:00"]
  };
  // Fully booked days (every time block is taken). Format: "YYYY-MM-DD"
  var FULL_DAYS = ["2026-12-12"];
  // Only these weekdays are bookable (0 = Sunday ... 6 = Saturday): weekends only
  var OPEN_WEEKDAYS = [0, 6];
  // Extra weekdays with their own opening hours (day of December: [startHour, endHour])
  var EXTRA_DAYS = { 8: [10, 13], 15: [10, 13], 21: [10, 14], 22: [10, 14] };
  // -----------------------------------------------------------------------

  var form = document.getElementById("xmas-form");
  if (!form) return;

  var daysEl = document.getElementById("xmas-days");
  var timesEl = document.getElementById("xmas-times");
  var hintEl = document.getElementById("xmas-times-hint");
  var dateInput = document.getElementById("xmas-date-input");
  var timeInput = document.getElementById("xmas-time-input");
  var summary = document.getElementById("xmas-summary");
  var status = document.getElementById("xmas-status");
  var submitBtn = document.getElementById("xmas-submit");
  var closedEl = document.getElementById("xmas-closed");

  var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return YEAR + "-" + pad(MONTH) + "-" + pad(d); }
  function dayDate(d) { return new Date(YEAR, MONTH - 1, d); }
  function label(d) {
    var dt = dayDate(d);
    return WEEKDAYS[dt.getDay()] + " " + d + " " + MONTHS[MONTH - 1];
  }
  function endOfDay(d) { return new Date(YEAR, MONTH - 1, d, END_HOUR, 0, 0); }

  var now = new Date();
  function slotsFor(d) {
    var from, to;
    if (EXTRA_DAYS[d]) { from = EXTRA_DAYS[d][0]; to = EXTRA_DAYS[d][1]; }
    else if (OPEN_WEEKDAYS.indexOf(dayDate(d).getDay()) !== -1) { from = START_HOUR; to = END_HOUR; }
    else return [];
    var out = [];
    for (var m = from * 60; m + SLOT_MINUTES <= to * 60; m += SLOT_MINUTES) out.push(m);
    return out;
  }
  function hm(min) { return pad(Math.floor(min / 60)) + ":" + pad(min % 60); }

  var selectedDay = null, selectedTime = null;

  function slotState(d, startMin) {
    var key = iso(d), t = hm(startMin);
    if (FULL_DAYS.indexOf(key) !== -1) return "taken";
    if (TAKEN[key] && TAKEN[key].indexOf(t) !== -1) return "taken";
    var start = new Date(YEAR, MONTH - 1, d, Math.floor(startMin / 60), startMin % 60, 0);
    if (start <= now) return "past";
    return "free";
  }
  function dayFree(d) {
    var list = slotsFor(d);
    for (var i = 0; i < list.length; i++) if (slotState(d, list[i]) === "free") return true;
    return false;
  }

  function renderDays() {
    daysEl.innerHTML = "";
    var any = false;
    for (var d = FIRST_DAY; d <= LAST_DAY; d++) {
      var free = dayFree(d);
      if (free) any = true;
      var dt = dayDate(d);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "xmas-chip xmas-day";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.dataset.day = d;
      b.disabled = !free;
      b.innerHTML = '<span class="wd">' + WEEKDAYS[dt.getDay()] + '</span><span class="dn">' + d + '</span><span class="mn">' + (FULL_DAYS.indexOf(iso(d)) !== -1 ? "Full" : "Dec") + '</span>';
      b.addEventListener("click", function () { selectDay(parseInt(this.dataset.day, 10)); });
      daysEl.appendChild(b);
    }
    if (!any) {
      form.hidden = true;
      closedEl.hidden = false;
    }
  }

  function renderTimes() {
    timesEl.innerHTML = "";
    if (selectedDay === null) { hintEl.hidden = false; return; }
    hintEl.hidden = true;
    slotsFor(selectedDay).forEach(function (s) {
      var state = slotState(selectedDay, s);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "xmas-chip xmas-time";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", selectedTime === hm(s) ? "true" : "false");
      b.dataset.time = hm(s);
      b.disabled = state !== "free";
      b.innerHTML = hm(s) + '<small>' + (state === "taken" ? "Taken" : hm(s + SLOT_MINUTES)) + '</small>';
      if (selectedTime === hm(s)) b.classList.add("selected");
      b.addEventListener("click", function () { selectTime(this.dataset.time); });
      timesEl.appendChild(b);
    });
  }

  function selectDay(d) {
    selectedDay = d;
    selectedTime = null;
    dateInput.value = iso(d);
    timeInput.value = "";
    daysEl.querySelectorAll(".xmas-day").forEach(function (el) {
      var on = parseInt(el.dataset.day, 10) === d;
      el.classList.toggle("selected", on);
      el.setAttribute("aria-checked", on ? "true" : "false");
    });
    setErr("date", false);
    renderTimes();
    updateSummary();
  }

  function selectTime(t) {
    selectedTime = t;
    timeInput.value = t;
    timesEl.querySelectorAll(".xmas-time").forEach(function (el) {
      var on = el.dataset.time === t;
      el.classList.toggle("selected", on);
      el.setAttribute("aria-checked", on ? "true" : "false");
    });
    setErr("time", false);
    updateSummary();
  }

  function updateSummary() {
    if (selectedDay === null) { summary.textContent = "Nothing selected yet."; return; }
    var s = label(selectedDay);
    if (selectedTime) {
      var mins = parseInt(selectedTime.slice(0, 2), 10) * 60 + parseInt(selectedTime.slice(3), 10);
      s += ", " + selectedTime + " – " + hm(mins + SLOT_MINUTES);
    }
    summary.textContent = "Your selection: " + s + " · €150";
  }

  function setErr(name, on) {
    var el = form.querySelector('.xmas-err[data-for="' + name + '"]');
    if (el) el.classList.toggle("visible", on);
  }

  function showStatus(msg, type) {
    status.textContent = msg;
    status.className = "form-status visible " + type;
    status.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  var rules = {
    "x-name": function (v) { return v.trim().length >= 2; },
    "x-email": function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
    "x-phone": function (v) { return v.trim().length >= 7; }
  };
  function validateField(f) {
    var ok = rules[f.id](f.value);
    f.closest(".field").classList.toggle("error", !ok);
    return ok;
  }
  Object.keys(rules).forEach(function (id) {
    var f = document.getElementById(id);
    f.addEventListener("blur", function () { validateField(f); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    if (selectedDay === null) { setErr("date", true); ok = false; }
    if (!selectedTime) { setErr("time", true); ok = false; }
    Object.keys(rules).forEach(function (id) {
      if (!validateField(document.getElementById(id))) ok = false;
    });
    var captchaOk = typeof grecaptcha !== "undefined" && grecaptcha.getResponse().length > 0;
    setErr("captcha", !captchaOk);
    if (!captchaOk) ok = false;
    if (!ok) { showStatus("Please fix the highlighted fields above.", "error"); return; }

    var honey = form.querySelector('input[name="_honey"]');
    if (honey && honey.value) return;

    var original = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
      .then(function (r) {
        if (!r.ok) throw new Error("failed");
        showStatus("Thank you! Your request for " + label(selectedDay) + " at " + selectedTime + " has been sent. We'll confirm your spot by email within 1-2 business days.", "success");
        form.reset();
        selectedDay = selectedTime = null;
        dateInput.value = timeInput.value = "";
        renderDays(); renderTimes(); updateSummary();
        if (typeof grecaptcha !== "undefined") grecaptcha.reset();
      })
      .catch(function () {
        showStatus("Something went wrong sending your request. Please email us directly or try again.", "error");
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = original;
      });
  });

  renderDays();
  renderTimes();
})();
