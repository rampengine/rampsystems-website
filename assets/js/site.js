(function () {
  "use strict";
  var WHATSAPP = "60149206833";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* Menu: Escape closes dropdowns and the phone menu */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (document.activeElement && document.activeElement.closest(".nav")) document.activeElement.blur();
    $$(".mnav[open]").forEach(function (m) { m.open = false; });
  });
  document.addEventListener("click", function (e) { $$(".mnav[open]").forEach(function (m) { if (!m.contains(e.target)) m.open = false; }); });

  /* Floating phone button: out of the way while a main button or the form is on screen */
  var sticky = $(".sticky"), mains = $$(".hero-row .btn, .cta .btn, .form, .foot .btn");
  if (sticky && mains.length && "IntersectionObserver" in window) {
    var seen = [], sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = seen.indexOf(e.target);
        if (e.isIntersecting && i < 0) seen.push(e.target);
        if (!e.isIntersecting && i > -1) seen.splice(i, 1);
      });
      sticky.classList.toggle("off", seen.length > 0);
      $("a", sticky).tabIndex = seen.length ? -1 : 0;
    });
    mains.forEach(function (m) { sio.observe(m); });
  }

  /* Sliders: arrows move one screenful, card by card, and wrap around at the ends */
  $$(".slider").forEach(function (s) {
    var t = $(".track,.tr-track", s), goal = null, timer; if (!t || !t.children.length) return;
    function go(to) {
      goal = to; t.style.scrollSnapType = "none"; clearTimeout(timer);
      t.scrollTo({ left: to, behavior: calm ? "auto" : "smooth" });
      timer = setTimeout(function () { if (Math.abs(t.scrollLeft - goal) > 2) t.scrollLeft = goal; t.style.scrollSnapType = ""; goal = null; }, 750);
    }
    $$(".arrow", s).forEach(function (a) {
      a.addEventListener("click", function () {
        var first = t.children[0].offsetLeft, stops = [], max = t.scrollWidth - t.clientWidth, now = goal == null ? t.scrollLeft : goal;
        $$(":scope > *", t).forEach(function (c) { var x = Math.min(c.offsetLeft - first, max); if (stops.indexOf(x) < 0) stops.push(x); });
        stops.sort(function (p, q) { return p - q; });
        var step = stops.length > 1 ? stops[1] - stops[0] : t.clientWidth, per = Math.max(1, Math.round(t.clientWidth / step)), cur = 0;
        stops.forEach(function (x, n) { if (Math.abs(x - now) < Math.abs(stops[cur] - now)) cur = n; });
        var last = stops.length - 1, next = a.classList.contains("next");
        go(next ? (cur >= last ? 0 : stops[Math.min(cur + per, last)]) : (cur <= 0 ? stops[last] : stops[Math.max(cur - per, 0)]));
      });
    });
  });

  /* Testimonial videos: the player loads only when a video section comes near the screen */
  var vids = $$("wistia-player");
  if (vids.length) {
    var started = false, start = function () {
      if (started) return; started = true;
      var add = function (src, mod) { var e = document.createElement("script"); e.src = src; e.async = true; if (mod) e.type = "module"; document.head.appendChild(e); };
      add("https://fast.wistia.com/player.js");
      vids.map(function (v) { return v.getAttribute("media-id"); }).filter(function (id, n, all) { return all.indexOf(id) === n; })
        .forEach(function (id) { add("https://fast.wistia.com/embed/" + id + ".js", true); });
    };
    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { vio.disconnect(); start(); } }, { rootMargin: "600px 0px" });
      $$("[data-testimonials]").forEach(function (x) { vio.observe(x); });
    } else start();
  }

  /* Pressed-button groups */
  function seg(root, cb) {
    var bs = $$("button", root);
    bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); cb(b.dataset.v, b); }); });
  }

  /* Demo: conversations that play out on a phone */
  $$("[data-demo=scenes]").forEach(function (d) {
    var S = JSON.parse($("script", d).textContent), log = $(".log", d), why = $(".why-box", d), run = 0, cur = Object.keys(S)[0];
    function step(x) {
      var b;
      if (x.k === "call" || x.k === "callok") { b = el("div", "b call" + (x.k === "callok" ? " ok" : "")); var w = el("div", "", x.t); w.appendChild(el("small", "", x.s)); b.appendChild(w); }
      else if (x.k === "star") { b = el("div", "b star"); b.appendChild(el("span", "stars", "★★★★★")); b.appendChild(el("span", "", x.t)); }
      else b = el("div", "b " + x.k, x.t);
      log.appendChild(b); log.scrollTop = log.scrollHeight;
    }
    function play(k) {
      var me = ++run, i = 0; cur = k; log.textContent = "";
      why.textContent = ""; why.appendChild(el("b", "", S[k].title)); why.appendChild(document.createTextNode(S[k].why));
      (function next() {
        if (me !== run || i >= S[k].steps.length) return;
        var x = S[k].steps[i++], talk = x.k === "us" || x.k === "them";
        if (calm) { step(x); return next(); }
        if (!talk) { step(x); return setTimeout(next, 800); }
        var dots = el("div", "dots" + (x.k === "them" ? " l" : "")); dots.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(dots); log.scrollTop = log.scrollHeight;
        setTimeout(function () { dots.remove(); if (me !== run) return; step(x); setTimeout(next, 650); }, 850);
      })();
    }
    seg($(".seg", d), play);
    $("[data-replay]", d).addEventListener("click", function () { play(cur); });
    if ("IntersectionObserver" in window && !calm) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); play(cur); } }, { threshold: .3 }); io.observe(d); } else play(cur);
  });

  var IMG = window.RAMP_IMG || {};
  var TR = {
    roofing: { n: "Roofing", biz: "Summit Roofing", offer: "Free roof inspection this week", q: "roof repair near me", c: "#B93C0B", h: "Roof leaking? We'll fix it fast." },
    hvac: { n: "HVAC", biz: "Polar Air Heating & Cooling", offer: "Book your AC tune-up today", q: "ac repair near me", c: "#1466B8", h: "No cool air? We're on our way." },
    plumbing: { n: "Plumbing", biz: "Blue Wrench Plumbing", offer: "Same-day leak repairs", q: "emergency plumber near me", c: "#0F6E84", h: "Burst pipe? Call us first." },
    electrician: { n: "Electrical", biz: "Bright Spark Electric", offer: "Free quote on panel upgrades", q: "electrician near me", c: "#8A5A00", h: "Safe wiring, done right." },
    landscaping: { n: "Landscaping", biz: "Green Acre Landscaping", offer: "Free design with every new patio", q: "landscapers near me", c: "#2C7A3A", h: "A yard the neighbors will talk about." },
    painting: { n: "Painting", biz: "Fresh Coat Painters", offer: "Free color consult and quote", q: "house painters near me", c: "#6A45B5", h: "Fresh paint. Clean finish. No mess." }
  };
  function bg(node, key) { if (IMG[key]) node.style.backgroundImage = 'url("' + IMG[key] + '")'; }
  function put(root, name, text) { $$('[data-p="' + name + '"]', root).forEach(function (n) { n.textContent = text; }); }

  /* Demo: Meta and Google ad builders */
  $$("[data-demo=ad]").forEach(function (d) {
    var tr = $("[data-i=trade]", d), biz = $("[data-i=biz]", d), offer = $("[data-i=offer]", d), city = $("[data-i=city]", d);
    function upd() {
      var b = biz.value.trim() || "Your business", o = offer.value.trim() || "Your best offer", c = city && city.value.trim() || "your city";
      put(d, "biz", b); put(d, "offer", o); put(d, "city", c); put(d, "init", b.charAt(0).toUpperCase()); put(d, "q", TR[tr.value].q); put(d, "trade", TR[tr.value].n);
      $$("[data-bg]", d).forEach(function (n) { bg(n, tr.value); });
    }
    function swap() { biz.value = TR[tr.value].biz; offer.value = TR[tr.value].offer; upd(); }
    tr.addEventListener("change", swap); [biz, offer, city].forEach(function (i) { if (i) i.addEventListener("input", upd); });
    var sg = $(".seg", d); if (sg) seg(sg, function (v) { $$("[data-show]", d).forEach(function (n) { n.hidden = n.dataset.show !== v; }); });
    swap();
  });

  /* Demo: website preview */
  $$("[data-demo=site]").forEach(function (d) {
    var site = $(".site", d);
    function set(k) { var t = TR[k]; site.style.setProperty("--c", t.c); put(d, "biz", t.biz); put(d, "head", t.h); put(d, "offer", t.offer); bg($(".sh", d), k); }
    seg($("[data-seg=trade]", d), set);
    seg($("[data-seg=dev]", d), function (v) { site.classList.toggle("mob", v === "phone"); });
    set("roofing");
  });

  /* Demo: before / after */
  $$("[data-demo=toggle]").forEach(function (d) { seg($(".seg", d), function (v) { $$("[data-show]", d).forEach(function (n) { n.hidden = n.dataset.show !== v; }); }); });

  /* Demo: inbox */
  $$("[data-demo=inbox]").forEach(function (d) {
    var M = JSON.parse($("script", d).textContent), h = $("[data-h]", d), log = $("[data-log]", d), f = $("form", d), cur = 0;
    function show(i) { cur = i; h.textContent = M[i].name + " · " + M[i].via; log.textContent = ""; M[i].m.forEach(function (x) { log.appendChild(el("div", "b " + x[0], x[1])); }); }
    seg($(".ib-l", d), function (v) { show(+v); });
    f.addEventListener("submit", function (e) { e.preventDefault(); var i = $("input", f), v = i.value.trim(); if (!v) return; M[cur].m.push(["us", v]); i.value = ""; show(cur); });
    show(0);
  });

  /* Demo: printing */
  $$("[data-demo=print]").forEach(function (d) {
    var p = $(".pr", d), n = $("[data-i=biz]", d), ph = $("[data-i=phone]", d);
    function upd() { put(d, "biz", n.value.trim() || "Your business"); put(d, "phone", ph.value.trim() || "(555) 014-2231"); }
    n.addEventListener("input", upd); ph.addEventListener("input", upd);
    seg($("[data-seg=item]", d), function (v) { p.className = "pr " + v; });
    seg($("[data-seg=color]", d), function (v) { p.style.setProperty("--c", v); });
    upd();
  });

  /* Book a call form: opens WhatsApp with the details filled in */
  var form = $("#call-form");
  if (form) {
    var want = new URLSearchParams(location.search).get("trade"), sel = $("#f-trade");
    if (want) $$("option", sel).forEach(function (o) { if (o.textContent === want) sel.value = o.value; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      [["f-name", "Add your name so we know who to call."], ["f-phone", "Add a phone number so we can reach you."]].forEach(function (r) {
        var i = document.getElementById(r[0]), m = document.getElementById(r[0] + "-err"), empty = !i.value.trim();
        m.textContent = empty ? r[1] : ""; m.hidden = !empty; i.setAttribute("aria-invalid", String(empty)); if (empty && !bad) bad = i;
      });
      if (bad) { bad.focus(); return; }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var lines = ["Hi Ramp Systems, I'd like to book a call.", "", "Name: " + v("f-name"), "Phone: " + v("f-phone")];
      if (v("f-biz")) lines.push("Business: " + v("f-biz"));
      if (v("f-trade")) lines.push("Trade: " + v("f-trade"));
      if (v("f-area")) lines.push("Service area: " + v("f-area"));
      if (v("f-need")) lines.push("I need help with: " + v("f-need"));
      if (v("f-msg")) lines.push("", v("f-msg"));
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
      $("#form-note").textContent = "WhatsApp should now be open with your details filled in. Press send there to finish booking.";
    });
  }
})();
