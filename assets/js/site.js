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

  /* Sliders */
  $$(".slider").forEach(function (s) {
    var t = $(".track,.tr-track", s); if (!t) return;
    $$(".arrow", s).forEach(function (a) {
      a.addEventListener("click", function () {
        var dir = a.classList.contains("next") ? 1 : -1, max = t.scrollWidth - t.clientWidth - 4, to = t.scrollLeft + dir * t.clientWidth;
        if (dir > 0 && t.scrollLeft >= max) to = 0; if (dir < 0 && t.scrollLeft <= 4) to = t.scrollWidth;
        t.scrollTo({ left: to, behavior: calm ? "auto" : "smooth" });
      });
    });
  });

  /* Testimonials */
  var T = window.RAMP_TESTIMONIALS || [];
  var local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  function player(src) {
    var m, url = null;
    if ((m = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/))) url = "https://www.youtube-nocookie.com/embed/" + m[1];
    else if ((m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/))) url = "https://player.vimeo.com/video/" + m[1];
    else if ((m = src.match(/wistia\.(?:com|net)\/(?:medias|embed\/iframe)\/(\w+)/))) url = "https://fast.wistia.net/embed/iframe/" + m[1];
    var v;
    if (url) { v = el("iframe"); v.src = url; v.loading = "lazy"; v.allow = "fullscreen; picture-in-picture"; v.allowFullscreen = true; v.title = "Client testimonial video"; }
    else { v = el("video"); v.src = src; v.controls = true; v.preload = "metadata"; v.playsInline = true; }
    return v;
  }
  function card(t, seeAll) {
    var c = el("article", "tcard"), box = el("div", "tvid"), copy = el("div", "tcopy");
    if (t) {
      box.appendChild(player(t.video));
      if (t.stars) { var st = el("div", "stars", "★★★★★".slice(0, t.stars)); st.setAttribute("role", "img"); st.setAttribute("aria-label", t.stars + " out of 5 stars"); copy.appendChild(st); }
      if (t.quote) copy.appendChild(el("p", "", "“" + t.quote + "”"));
      var f = el("footer"); f.appendChild(el("span", "", "– " + t.name + (t.trade ? ", " + t.trade : "")));
      if (seeAll) { var a = el("a", "", "See All →"); a.href = "results.html"; f.appendChild(a); } copy.appendChild(f);
    } else {
      c.classList.add("slot"); box.textContent = "Client video goes here";
      copy.appendChild(el("p", "", "What your client says in the video goes here.")); var g = el("footer"); g.appendChild(el("span", "", "– Client name, trade")); copy.appendChild(g);
    }
    c.appendChild(box); c.appendChild(copy); return c;
  }
  $$("[data-testimonials]").forEach(function (sec) {
    var host = $(".track,.tgrid", sec), all = host.classList.contains("tgrid");
    if (!T.length && !local) { sec.hidden = true; return; }
    (T.length ? T : [null, null, null, null, null, null].slice(0, all ? 6 : 4)).forEach(function (t) { host.appendChild(card(t, !all)); });
  });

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
