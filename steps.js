/* Long question and checklist pages: one topic at a time, split into short parts.
   Everything stays on the page, so saved answers, copying, Excel download and printing work as before. */
(function () {
  var me = document.currentScript, names = me.dataset.names.split("|"), itemSel = me.dataset.items, main = document.querySelector("main");
  var css = document.createElement("style");
  css.textContent = ".fbtop{position:static!important}" + "@media screen{.st-off{display:none!important}}@media print{.st-tabs,.st-nav{display:none!important}}" +
    ".st-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 18px;scroll-margin-top:206px}@media(min-width:700px){.st-tabs{grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr))}}" +
    ".st-tabs button{font:600 15px/1.2 Inter,system-ui,sans-serif;min-height:48px;padding:6px 8px;border:0;border-radius:12px;background:#2e4476;color:#fff;cursor:pointer}" +
    ".st-tabs button[aria-pressed=true]{background:#fa842d;color:#18284c}" +
    ".st-nav{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:18px 0}" +
    ".st-nav button{font:600 16px/1.2 Inter,system-ui,sans-serif;min-height:48px;padding:10px 18px;border-radius:999px;border:0;background:#2e4476;color:#fff;cursor:pointer}" +
    ".st-nav .st-next{background:#fa842d;color:#18284c;margin-left:auto}.st-nav .st-all{background:none;color:inherit;text-decoration:underline;padding:10px 4px}.st-nav [hidden]{display:none}" +
    ".st-tabs button:focus-visible,.st-nav button:focus-visible,.fold summary:focus-visible{outline:3px solid #fa842d;outline-offset:2px}main section.grp{margin-top:0}main .out#answers{margin-top:0}" +
    ".fold summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;gap:8px;list-style:none}.fold summary::-webkit-details-marker{display:none}.fold summary::after{content:'+';margin-left:auto;font-size:24px;line-height:1}.fold[open] summary::after{content:'\\2212'}";
  document.head.appendChild(css);
  function groups() { return Array.prototype.slice.call(main.querySelectorAll("section.grp,section.out")); }
  function items(g) { return Array.prototype.slice.call(g.querySelectorAll(itemSel)); }
  var tab = 0, part = 0, whole = false, parts = [], who = main.querySelector(".who");
  var tabs = document.createElement("div"); tabs.className = "st-tabs"; tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Choose a topic");
  names.forEach(function (n, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = n; b.onclick = function () { go(i, 0); }; tabs.appendChild(b); });
  var first = groups()[0], holder = first.parentNode.id ? first.parentNode : first; holder.parentNode.insertBefore(tabs, who || holder);
  var nav = document.createElement("div"); nav.className = "st-nav";
  nav.innerHTML = '<button type="button" class="st-back">Back</button><button type="button" class="st-all"></button><button type="button" class="st-next">Next</button>';
  var last = groups().pop(); last.parentNode.insertBefore(nav, last.nextSibling);
  var back = nav.children[0], all = nav.children[1], next = nav.children[2];
  // the long introduction shows with the first part only, so every part stays under two and a half phone screens
  var folds = Array.prototype.slice.call(document.querySelectorAll("details.fold"));
  var intro = folds.concat(Array.prototype.slice.call(document.querySelectorAll("header p")));
  folds.forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) folds.forEach(function (o) { if (o !== d) o.open = false; }); }); });
  var cache = {};
  function introOn(on) { intro.forEach(function (e) { e.classList.toggle("st-off", !on); }); }
  function split(g) {
    var its = items(g), key = [tab, innerWidth, its.length].join(), at = 0;
    if (cache[key]) return cache[key].map(function (n) { at += n; return its.slice(at - n, at); }); // keep the same parts while someone is moving through them
    var lead = g.querySelector("p"), most = Math.max(innerHeight, 640) * 2.4, sizes, room, roomFirst;
    its.forEach(function (q) { q.classList.remove("st-off"); });
    sizes = its.map(function (q) { return q.offsetHeight + 12; });
    its.forEach(function (q) { q.classList.add("st-off"); });
    [back, all, next].forEach(function (b) { b.hidden = false; }); all.textContent = "Show in short parts"; next.textContent = "Next (10 of 10)";
    introOn(false); room = roomFirst = most - document.body.offsetHeight;
    if (lead && its.length) room += lead.offsetHeight;
    if (!tab) { // leave room for whichever fold-out is opened
      introOn(true); var was = folds.map(function (d) { return d.open; }), tall = 0;
      folds.forEach(function (d) { folds.forEach(function (o) { o.open = o === d; }); tall = Math.max(tall, document.body.offsetHeight); });
      folds.forEach(function (d, i) { d.open = was[i]; }); roomFirst = most - (tall || document.body.offsetHeight);
    }
    var out = [[]], h = 0;
    its.forEach(function (q, i) { if (h && h + sizes[i] > (out.length < 2 ? roomFirst : room)) { out.push([]); h = 0; } out[out.length - 1].push(q); h += sizes[i]; });
    cache[key] = out.map(function (p) { return p.length; });
    return out;
  }
  function show() {
    var gs = groups(), g = gs[tab];
    gs.forEach(function (s, i) { s.classList.toggle("st-off", i !== tab); });
    if (who) who.classList.toggle("st-off", tab !== 0 && tab !== gs.length - 1);
    parts = split(g); if (part < 0 || part >= parts.length) part = parts.length - 1;
    introOn(!tab && !part);
    var lead = items(g).length && g.querySelector("p"); if (lead) lead.classList.toggle("st-off", !whole && part > 0);
    parts.forEach(function (p, i) { p.forEach(function (q) { q.classList.toggle("st-off", !whole && i !== part); }); });
    Array.prototype.forEach.call(tabs.children, function (b, i) { b.setAttribute("aria-pressed", String(i === tab)); });
    var end = whole || part === parts.length - 1;
    back.hidden = !tab && (whole || !part);
    next.hidden = end && tab === gs.length - 1;
    next.textContent = end ? "Next: " + names[Math.min(tab + 1, names.length - 1)] : "Next (" + (part + 2) + " of " + parts.length + ")";
    all.hidden = parts.length < 2; all.textContent = whole ? "Show in short parts" : "Show all " + items(g).length;
  }
  function go(t, p) { tab = t; part = p; whole = false; show(); tabs.scrollIntoView({ block: "start" }); }
  next.onclick = function () { if (!whole && part < parts.length - 1) go(tab, part + 1); else go(tab + 1, 0); };
  back.onclick = function () { if (!whole && part) go(tab, part - 1); else go(tab - 1, -1); };
  all.onclick = function () { whole = !whole; part = 0; show(); if (!whole) tabs.scrollIntoView({ block: "start" }); };
  function hash() { // links straight to a question, a topic or "my answers"
    var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!el) return;
    groups().forEach(function (g, i) { if (g !== el && !g.contains(el)) return; tab = i; part = 0; whole = false; show();
      parts.forEach(function (p, n) { p.forEach(function (q) { if (q === el || q.contains(el)) part = n; }); }); show(); (g === el ? tabs : el).scrollIntoView({ block: "start" }); });
  }
  addEventListener("hashchange", hash);
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) hash(); });
  var list = document.getElementById("list"); if (list) new MutationObserver(show).observe(list, { childList: true }); // the checklist redraws after each tick
  var w = innerWidth; addEventListener("resize", function () { if (innerWidth !== w) { w = innerWidth; show(); } });
  show(); hash(); if (document.fonts) document.fonts.ready.then(function () { cache = {}; show(); });
})();
