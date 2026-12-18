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
        mapUrl: "https://maps.app.goo.gl/DMTRaFQ3nEFSrEyM7",
        qrImage: "assets/qr-wedding.svg"
      },
      reception: {
        title: "Wedding Reception of Sangeeth & Gayathri",
        start: "2027-02-01T16:00:00+05:30",
        end:   "2027-02-01T21:00:00+05:30",
        location: "CR Auditorium, Eachur, Kannur",
        mapUrl: "https://maps.app.goo.gl/UNAiCFH9PA7x2gGU8",
        qrImage: "assets/qr-reception.svg"
      }
    },
    countdownTo: "wedding"             // which event the countdown targets
  };

  var root = document.documentElement;
  root.classList.add("js");
  var cover = document.getElementById("cover");

  /* ---------- Opening cover ---------- */
  function openInvite() {
    cover.classList.add("gone");
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    initReveal();
  }
  if (/[?&]open\b/.test(location.search) || location.hash.length > 1) {
    openInvite();
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (t) t.scrollIntoView();
  }
  document.getElementById("openBtn").addEventListener("click", openInvite);

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal ---------- */
  var revealStarted = false;
  function initReveal() {
    if (revealStarted) return; revealStarted = true;
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.05, rootMargin: "0px 0px 12% 0px" }) : null;
    document.querySelectorAll(".page > .card").forEach(function (card) {
      card.classList.add("reveal-card");
      var i = 0;
      Array.prototype.forEach.call(card.children, function (el) {
        if (el.classList.contains("corner")) return;
        el.classList.add("reveal"); el.style.setProperty("--i", Math.min(i++, 6) + 1);
        if (io) io.observe(el); else el.classList.add("in");
      });
      if (io) io.observe(card); else card.classList.add("in");
    });
  }

  /* ---------- Gallery carousel ---------- */
  (function () {
    var track = document.getElementById("prints"), dotsEl = document.getElementById("dots");
    if (!track) return;
    var slides = Array.prototype.slice.call(track.querySelectorAll(".print")), cur = 0, paused = false, timer, dots = [];
    slides.forEach(function (_, i) {
      var d = document.createElement("i"); dots.push(d); dotsEl.appendChild(d);
    });
    function target(i) { var s = slides[i]; return s.offsetLeft - (track.clientWidth - s.clientWidth) / 2; }
    function go(i) {
      cur = (i + slides.length) % slides.length;
      track.scrollTo({ left: target(cur), behavior: reduce ? "auto" : "smooth" });
    }
    function mark() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      slides.forEach(function (s, i) {
        var d = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; }
      });
      cur = best;
      slides.forEach(function (s, i) { s.classList.toggle("active", i === best); dots[i].classList.toggle("on", i === best); });
    }
    track.addEventListener("scroll", function () { window.requestAnimationFrame(mark); }, { passive: true });
    document.querySelector(".car-btn.prev").addEventListener("click", function () { go(cur - 1); });
    document.querySelector(".car-btn.next").addEventListener("click", function () { go(cur + 1); });
    ["pointerdown", "touchstart", "mouseenter", "focusin"].forEach(function (ev) { track.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    ["touchend", "mouseleave", "focusout"].forEach(function (ev) { track.addEventListener(ev, function () { setTimeout(function () { paused = false; }, 2500); }, { passive: true }); });
    // drag to slide with a mouse
    var down = false, sx = 0, sl = 0;
    track.addEventListener("mousedown", function (e) { down = true; sx = e.pageX; sl = track.scrollLeft; track.style.scrollSnapType = "none"; });
    window.addEventListener("mousemove", function (e) { if (down) track.scrollLeft = sl - (e.pageX - sx); });
    window.addEventListener("mouseup", function () { if (!down) return; down = false; track.style.scrollSnapType = ""; go(cur); });
    var vis = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: 0.3 }).observe(track);
    if (!reduce) timer = setInterval(function () { if (!paused && vis && !document.hidden) go(cur + 1); }, 2900);
    window.addEventListener("resize", function () { go(cur); });
    track.scrollLeft = target(0); mark();
    window.addEventListener("load", function () { track.scrollLeft = target(cur); mark(); });
  })();

  /* ---------- Falling petals & leaves ---------- */
  (function () {
    var cv = document.getElementById("petals");
    if (!cv || reduce || !cv.getContext) return;
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), ps = [];
    var COLORS = [["#f08a24", "#c4560f"], ["#f4b32c", "#d98a14"], ["#f29bb0", "#cf5f82"], ["#fbd3dc", "#e48aa3"], ["#7fae4f", "#3f6e2b"], ["#9bc07a", "#4e8a2e"]];
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function make(initial) {
      var leaf = Math.random() < 0.3, c = COLORS[leaf ? 4 + (Math.random() < .5 ? 0 : 1) : Math.floor(Math.random() * 4)];
      return { x: Math.random() * W, y: initial ? Math.random() * H : -20 - Math.random() * 60, s: 7 + Math.random() * 9,
        vy: 0.6 + Math.random() * 1.1, sw: 0.5 + Math.random() * 1.2, ph: Math.random() * 6.28, sp: 0.01 + Math.random() * 0.02,
        r: Math.random() * 6.28, vr: (Math.random() - .5) * 0.05, flip: Math.random() * 6.28, vf: 0.02 + Math.random() * 0.04,
        leaf: leaf, c: c, o: 0.75 + Math.random() * 0.25 };
    }
    function init() { size(); ps = []; var n = W < 600 ? 16 : 30; for (var i = 0; i < n; i++) ps.push(make(true)); }
    function draw(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.flip)); ctx.globalAlpha = p.o;
      var s = p.s, g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, p.c[0]); g.addColorStop(1, p.c[1]); ctx.fillStyle = g;
      ctx.beginPath();
      if (p.leaf) { ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * .8, -s * .2, 0, s); ctx.quadraticCurveTo(-s * .8, -s * .2, 0, -s); }
      else { ctx.moveTo(0, -s); ctx.bezierCurveTo(s * .9, -s * .6, s * .7, s * .6, 0, s); ctx.bezierCurveTo(-s * .7, s * .6, -s * .9, -s * .6, 0, -s); }
      ctx.fill();
      if (p.leaf) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.stroke(); }
      ctx.restore();
    }
    function frame() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i]; p.ph += p.sp; p.y += p.vy; p.x += Math.sin(p.ph) * p.sw; p.r += p.vr; p.flip += p.vf;
          if (p.y > H + 24 || p.x < -40 || p.x > W + 40) ps[i] = make(false);
          draw(p);
        }
      }
      requestAnimationFrame(frame);
    }
    init(); addEventListener("resize", size); requestAnimationFrame(frame);
  })();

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
  function setNum(el, v) {
    if (el.textContent === v) return;
    var had = el.textContent !== "00" || v !== "00";
    el.textContent = v;
    if (had && !reduce) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  }
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    setNum(nums.days, pad(Math.floor(s / 86400)));
    setNum(nums.hours, pad(Math.floor((s % 86400) / 3600)));
    setNum(nums.mins, pad(Math.floor((s % 3600) / 60)));
    setNum(nums.secs, pad(s % 60));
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
