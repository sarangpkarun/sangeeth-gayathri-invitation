(function () {
  "use strict";

  /* =====================================================================
     CONFIG — fill these in later. Empty values degrade gracefully.
     ===================================================================== */
  var CONFIG = {
    siteUrl: "",                       // TODO: live URL, e.g. "https://your-site.example/" (used by Share; falls back to current page)
    events: {
      wedding: {
        title: "Wedding of Sangeeth & Gayathri",
        start: "2027-01-31T10:30:00+05:30",
        end:   "2027-01-31T11:00:00+05:30",
        location: "White Castle Auditorium, Mathottam, Kannanchery, Kozhikode",
        mapUrl: "",                    // TODO: Google Maps link
        qrImage: ""                    // TODO: e.g. "assets/qr-wedding.png"
      },
      reception: {
        title: "Wedding Reception of Sangeeth & Gayathri",
        start: "2027-02-01T16:00:00+05:30",
        end:   "2027-02-01T21:00:00+05:30",
        location: "CR Auditorium, Eachur, Kannur",
        mapUrl: "",                    // TODO: Google Maps link
        qrImage: ""                    // TODO: e.g. "assets/qr-reception.png"
      }
    },
    countdownTo: "wedding"             // which event the countdown targets
  };

  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cover = document.getElementById("cover");

  /* ---------- Reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 }) : null;
  function startReveals() {
    document.querySelectorAll(".reveal").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });
  }

  /* ---------- Opening cover ---------- */
  function finishOpen() {
    document.body.classList.remove("locked");
    cover.classList.add("gone");
    startReveals();
  }
  if (/[?&]open\b/.test(location.search) || location.hash.length > 1) {
    cover.classList.add("gone");
    document.body.classList.remove("locked");
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (t) { root.style.scrollBehavior = "auto"; t.scrollIntoView(); root.style.scrollBehavior = ""; }
    startReveals();
  }
  document.getElementById("openBtn").addEventListener("click", function () {
    cover.classList.add("open");
    window.scrollTo(0, 0);
    setTimeout(finishOpen, reduceMotion ? 50 : 900);
  });

  /* ---------- Gallery: tap a print to bring it forward ---------- */
  document.querySelectorAll(".prints .print button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var fig = btn.parentNode, was = fig.classList.contains("front");
      document.querySelectorAll(".prints .front").forEach(function (s) { s.classList.remove("front"); });
      if (!was) fig.classList.add("front");
    });
  });

  /* ---------- Events: directions, QR, calendar ---------- */
  function icsDate(iso) { return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function icsText(s) { return String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); }
  function downloadIcs(key, ev) {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sangeeth and Gayathri//Invitation//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:" + key + "-sangeeth-gayathri-2027@invitation", "DTSTAMP:" + icsDate(new Date().toISOString()),
      "DTSTART:" + icsDate(ev.start), "DTEND:" + icsDate(ev.end),
      "SUMMARY:" + icsText(ev.title), "LOCATION:" + icsText(ev.location),
      ev.mapUrl ? "URL:" + ev.mapUrl : "", "END:VEVENT", "END:VCALENDAR"].filter(Boolean);
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = key + "-sangeeth-gayathri.ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  document.querySelectorAll("[data-event]").forEach(function (el) {
    var key = el.dataset.event, ev = CONFIG.events[key];
    if (!ev) return;
    var map = el.querySelector("[data-map]");
    if (ev.mapUrl) { map.href = ev.mapUrl; }
    else { map.removeAttribute("href"); map.setAttribute("aria-disabled", "true"); map.textContent = "Directions"; }
    var qr = el.querySelector("[data-qr]");
    if (ev.qrImage) { qr.innerHTML = ""; var im = new Image(); im.src = ev.qrImage; im.alt = "QR code for directions"; qr.appendChild(im); }
    else if (!ev.mapUrl) { qr.hidden = false; }
    el.querySelector("[data-ics]").addEventListener("click", function () { downloadIcs(key, ev); });
  });

  /* ---------- Countdown ---------- */
  var target = new Date(CONFIG.events[CONFIG.countdownTo].start).getTime();
  var nums = {};
  document.querySelectorAll("#countdown b").forEach(function (n) { nums[n.dataset.unit] = n; });
  function pad(n) { return String(n).padStart(2, "0"); }
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    nums.days.textContent = pad(Math.floor(s / 86400));
    nums.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    nums.mins.textContent = pad(Math.floor((s % 3600) / 60));
    nums.secs.textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Share ---------- */
  var shareMsg = document.getElementById("shareMsg");
  document.getElementById("shareBtn").addEventListener("click", function () {
    var url = CONFIG.siteUrl || location.href.split("#")[0].split("?")[0];
    var data = { title: "Sangeeth & Gayathri — Wedding Invitation", text: "You're invited! Wedding 31 Jan 2027 (Kozhikode) · Reception 1 Feb 2027 (Kannur)", url: url };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    var done = function () { shareMsg.textContent = "Link copied!"; };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { shareMsg.textContent = url; });
    else shareMsg.textContent = url;
  });
})();
