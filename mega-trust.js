/* Mega preview add-on: cookies, consent, newsletter and visitor stats (15 Dec 2026).

   1. Cookie banner on every page. Nothing that measures visitors runs until the visitor taps Accept.
      The choice is kept on the device (key mega_consent). "Cookie settings" in the footer opens it again.
   2. Quote form: "I agree to the privacy notice" box (needed to send) and an unticked
      "send me Mega news" box. The choice, with date and time, goes into the email to Mega as the
      consent record the Spam Act asks for (who, when, how).
   3. Newsletter sign-up in the footer. PREVIEW: kept on this device and shown in the staff console.
   4. Visitor stats, only after Accept: pages viewed, time on each page, scroll depth, where on the page
      people click (for the heat map), and the visitor's state or country from their device's time zone.
      PREVIEW: kept on this device and shown in the staff console (Website and app).
   5. Real tools switch on with one setting each, once Mega has the accounts (see CONFIG): Microsoft Clarity
      (heat maps, time on site, free) and Cloudflare Web Analytics (country, page views, no cookies, free).
   Pages shown inside the console's heat map viewer (in a frame) do not show the banner or record anything. */
(function () {
  "use strict";
  var CONFIG = {
    clarityId: "",          // Microsoft Clarity project id: loads Clarity after Accept. Empty = off.
    cloudflareToken: "",    // Cloudflare Web Analytics token: cookie-free page counts. Empty = off.
    // Queensland electrical contractor licence, exactly as printed on the licence. Shows at the foot of every page
    // once both are filled in (Electrical Safety Regulation 2013 (Qld), section 65). Empty = nothing shown.
    qldLicence: { number: "", name: "" },
    preview: true           // keep stats and sign-ups on this device and show them in the staff console
  };
  var CONSENT = "mega_consent", STATS = "mega_stats", NEWS = "mega_nl";
  var VERSION = 1;          // bump when the cookie policy changes: everyone is asked again
  var framed = (function () { try { return window.top !== window.self; } catch (e) { return true; } })();
  var page = location.pathname.split("/").pop() || "index.html";

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function when(t) { return new Date(t).toLocaleString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }); }

  /* ---------- where the visitor is, from the device's time zone (no IP address, no GPS) ---------- */
  var TZ = {
    "Australia/Brisbane": "Queensland", "Australia/Lindeman": "Queensland", "Australia/Sydney": "New South Wales or ACT",
    "Australia/Canberra": "ACT", "Australia/Melbourne": "Victoria", "Australia/Hobart": "Tasmania", "Australia/Adelaide": "South Australia",
    "Australia/Broken_Hill": "New South Wales", "Australia/Darwin": "Northern Territory", "Australia/Perth": "Western Australia"
  };
  function region() {
    var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (TZ[tz]) return { region: TZ[tz], country: "Australia", tz: tz };
    var city = tz.split("/").pop().replace(/_/g, " ");
    return { region: city || "Unknown", country: tz.indexOf("Australia/") === 0 ? "Australia" : "Outside Australia", tz: tz };
  }

  /* ---------- consent ---------- */
  var consent = get(CONSENT, null);
  if (consent && consent.v !== VERSION) consent = null;
  function analyticsOn() { return !!(consent && consent.analytics); }
  window.MegaConsent = { get: function () { return consent; }, open: function () { banner(true); } };

  var css = el("style");
  css.textContent =
    ".mc-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:760px;margin:0 auto;background:#fff;color:#2d2929;border-radius:16px;" +
    "box-shadow:0 18px 50px -12px rgba(8,14,32,.45);border:1px solid #dde2ec;border-top:4px solid #fa842d;padding:16px 18px;font:500 15px/1.45 Inter,'Segoe UI',system-ui,sans-serif}" +
    ".mc-bar h2{margin:0 0 4px;font:700 17px/1.25 Sora,Inter,sans-serif;color:#18284c}.mc-bar p{margin:0 0 12px}" +
    ".mc-bar a{color:#18284c;text-decoration:underline}.mc-btns{display:flex;flex-wrap:wrap;gap:10px;align-items:center}" +
    ".mc-btns button{min-height:44px;padding:0 20px;border-radius:999px;font:700 15px/1 Inter,sans-serif;cursor:pointer;border:2px solid #18284c}" +
    ".mc-yes{background:#18284c;color:#fff}.mc-no{background:#fff;color:#18284c}" +
    ".mc-btns button:focus-visible{outline:3px solid #fa842d;outline-offset:2px}" +
    // a button is never narrower than its words: on the narrowest phones the two stack instead of being cut
    ".mc-btns button{min-width:max-content}" +
    // opened from the footer, the box must not pick up the footer's white links
    ".mc-bar a{color:#18284c!important}" +
    // dark look: a solid dark card with light words on every page, whatever the page's own dark rules say
    "html[data-look=dark] .mc-bar{background:#14224a!important;color:#e6ebf5!important;border-color:#26365e;border-top-color:#fa842d;border-bottom-color:#fa842d}" +
    "html[data-look=dark] .mc-bar :is(h2,b){color:#f2f5fb!important}html[data-look=dark] .mc-bar :is(p,li,label){color:#e6ebf5!important}html[data-look=dark] .mc-bar a{color:#ffb070!important}" +
    "html[data-look=dark] .mc-btns .mc-yes{background:#f2f5fb;color:#18284c;border-color:#f2f5fb}html[data-look=dark] .mc-btns .mc-no{background:#14224a;color:#f2f5fb;border-color:#8fa6d8}" +
    ".mc-opts{margin:0 0 12px;padding:0;list-style:none}.mc-opts li{display:flex;gap:10px;align-items:flex-start;padding:6px 0}" +
    ".mc-opts input{width:20px;height:20px;margin-top:2px;accent-color:#fa842d;flex:none}" +
    "@media(max-width:600px){.mc-btns button{flex:1 1 40%;font-size:14px;padding-left:10px;padding-right:10px;white-space:nowrap}.mc-bar{font-size:14px;padding:12px 14px}.mc-bar h2{font-size:16px}.mc-bar p{margin-bottom:10px}}" +
    ".mc-bar a.mc-pol{display:inline-block;min-height:0;white-space:nowrap;padding:12px 0;margin:-12px 0}" +
    "@media(min-width:601px){.mc-bar{position:relative;left:auto;right:auto;bottom:auto;max-width:none;margin:0;border-radius:0;border:0;border-bottom:4px solid #fa842d;box-shadow:none;background:#f6f7fb;padding:18px max(24px,calc(50% - 560px))}}" +
    "@media(min-width:1000px){.mc-bar.mc-short{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:40px;align-items:center}" +
    ".mc-short h2,.mc-short p{grid-column:1}.mc-short p{margin:0}.mc-short .mc-btns{grid-column:2;grid-row:1/3;flex-wrap:nowrap}}" +
    ".nl-row{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;padding:18px 0 4px;border-top:1px solid rgba(255,255,255,.12)}" +
    ".nl-row h3{margin:0!important;flex:1 1 100%;color:#fa842d!important}" +
    ".nl-row form{display:flex;flex-wrap:wrap;gap:10px;flex:1 1 100%;align-items:center}" +
    ".nl-row input[type=email]{flex:0 1 420px;min-width:200px;min-height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;padding:0 16px;font:500 15px Inter,sans-serif}" +
    ".nl-row input[type=email]::placeholder{color:#c9d0e0}" +
    ".nl-row button{min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#fa842d;color:#1a1206;font:700 15px Inter,sans-serif;cursor:pointer}" +
    ".nl-row .nl-note{flex:1 1 100%;margin:0;font-size:13px;opacity:.85}.nl-row .nl-note a{text-decoration:underline}" +
    ".nl-row .nl-msg{flex:1 1 100%;margin:0;font-weight:600;color:#ffd2ad}.nl-row .nl-msg:empty{display:none}" +
    ".mc-link{background:none;border:0;padding:0;color:inherit;font:inherit;opacity:.88;cursor:pointer;text-decoration:none}" +
    ".mc-link:hover{text-decoration:underline}" +
    ".mc-bar a,.mc-link,footer .legal a{display:inline-flex;align-items:center;min-height:44px}" +
    ".mc-bar.mc-in{grid-column:1/-1;position:relative;z-index:auto;left:auto;right:auto;bottom:auto!important;max-width:none;margin:12px 0;border-radius:12px;padding:18px 20px;scroll-margin:90px 0 120px}" +
    "footer .legal{align-items:center}.nl-row .nl-note a{display:inline;min-height:0}" +
    ".book .chk.bad{outline:2px solid #d83a2a;outline-offset:4px;border-radius:6px}.book .chk-err{grid-column:1/-1;margin:-4px 0 4px;color:#b42318;font:600 .92rem/1.4 Inter,sans-serif}" +
    ".book .chk{display:flex!important;grid-template-columns:none;gap:10px;align-items:flex-start;font:500 .92rem/1.45 var(--f-body,Inter,sans-serif)!important}" +
    ".book .chk input{width:20px;height:20px;margin-top:2px;flex:none;accent-color:#fa842d}.book .chk a{color:inherit;text-decoration:underline}";
  document.head.appendChild(css);

  function lift(bar) {          // keep the banner above the phone call bar
    var m = document.querySelector(".mbar"), h = 0;
    if (m && getComputedStyle(m).display !== "none" && getComputedStyle(m).position === "fixed") h = m.getBoundingClientRect().height;
    var b = document.body;
    if (bar._near) {           // opened from Cookie settings: show it right where the visitor is, in the flow
      bar.style.bottom = "";
      if (bar.previousElementSibling !== bar._near) bar._near.insertAdjacentElement("afterend", bar);
      return;
    }
    if (innerWidth > 600) {     // laptops: the banner sits at the top of the page, in the flow, covering nothing
      bar.style.bottom = ""; b.style.paddingBottom = "";
      if (b.firstElementChild !== bar) b.insertBefore(bar, b.firstChild);
      return;
    }
    bar.style.bottom = (12 + h) + "px";

  }
  function banner(details, near) {
    if (framed) return;
    var old = document.querySelector(".mc-bar"); if (old) { old.remove(); document.body.style.paddingBottom = ""; }
    var bar = el("section", "mc-bar");
    if (!details) bar.classList.add("mc-short");
    if (near) { bar.classList.add("mc-in"); bar._near = near; }
    bar.setAttribute("role", "dialog"); bar.setAttribute("aria-labelledby", "mcH"); bar.setAttribute("aria-live", "polite");
    var on = analyticsOn();
    bar.innerHTML = '<h2 id="mcH">Cookies on this site</h2>' +
      (details
        ? '<ul class="mc-opts"><li><input type="checkbox" checked disabled id="mcNeed"><label for="mcNeed"><b>Needed for the site to work</b><br>Remembers your choices on this device, like this one. Always on.</label></li>' +
          '<li><input type="checkbox" id="mcStats"' + (on ? " checked" : "") + '><label for="mcStats"><b>Visitor stats</b><br>Counts visits and time on each page, and shows which parts of a page people tap, so Mega can make the site easier to use.</label></li></ul>' +
          '<div class="mc-btns"><button type="button" class="mc-yes" data-mc="save">Save my choice</button><button type="button" class="mc-no" data-mc="cancel">Cancel</button><a href="cookies.html">Cookie policy</a></div>'
        : '<p>May we count visits and taps to make this site easier to use? No advertising. <a class="mc-pol" href="cookies.html">Cookie policy</a></p>' +
          '<div class="mc-btns"><button type="button" class="mc-yes" data-mc="yes">Accept</button><button type="button" class="mc-no" data-mc="no">Only what\'s needed</button></div>');
    bar.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-mc]"); if (!b) return;
      if (b.dataset.mc === "cancel") { bar.remove(); return; }   // close without changing anything
      var yes = b.dataset.mc === "yes" || (b.dataset.mc === "save" && bar.querySelector("#mcStats").checked);
      var was = analyticsOn();
      consent = { v: VERSION, analytics: yes, at: Date.now() };
      put(CONSENT, consent);
      bar.remove(); document.body.style.paddingBottom = "";
      if (yes && !was) start();
      if (!yes && was) { stop(); }
    });
    document.body.appendChild(bar);
    lift(bar); window.addEventListener("resize", function () { if (bar.isConnected) lift(bar); });
    var first = bar.querySelector("button");
    if (details && first) {
      if (near || innerWidth > 600) bar.scrollIntoView({ block: near ? "center" : "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      first.focus({ preventScroll: true });
    }
  }

  /* ---------- footer: newsletter row, Cookies and Cookie settings links ---------- */
  function footer() {
    var lic = CONFIG.qldLicence;
    if (lic.number && lic.name) document.querySelectorAll(".lic-note").forEach(function (e) {
      if (e.textContent.trim() === "Licence numbers on request.") e.textContent = " QLD electrical contractor licence " + lic.number + ". NSW and VIC licence numbers on request.";
    });
    var legal = document.querySelector("footer .legal"); if (!legal) return;
    if (!legal.querySelector('a[href="cookies.html"]')) {
      var priv = legal.querySelector('a[href="privacy.html"]');
      var c = el("a", null, "Cookies"); c.href = "cookies.html";
      var s = el("button", "mc-link", "Cookie settings"); s.type = "button";
      s.addEventListener("click", function () { banner(true, legal); });
      if (priv) { priv.insertAdjacentElement("afterend", s); priv.insertAdjacentElement("afterend", c); } else { legal.appendChild(c); legal.appendChild(s); }
    }
    if (lic.number && lic.name && !document.querySelector(".lic-row")) {
      var line = el("p", "lic-row"); line.style.cssText = "grid-column:1/-1;order:5;margin:0;font-weight:600";
      line.textContent = lic.name + ". Licensed under the Electrical Safety Act 2002 (Qld): electrical contractor licence " + lic.number + ".";
      legal.parentNode.insertBefore(line, legal);
    }
    if (!document.querySelector(".nl-row")) {
      var row = el("div", "nl-row",
        '<h3 id="nlH">Mega news by email</h3>' +
        '<form novalidate aria-labelledby="nlH"><input type="email" name="email" required autocomplete="email" placeholder="Your work email" aria-label="Your work email">' +
        '<button type="submit">Sign up</button>' +
        '<p class="nl-note">' + (CONFIG.preview ? "The newsletter hasn't started yet. When it does: occasional" : "Occasional") + ' project news from Mega Electrics. Unsubscribe any time. See the <a href="privacy.html#marketing">privacy notice</a>.</p>' +
        '<p class="nl-msg" role="status"></p></form>');
      legal.parentNode.insertBefore(row, legal);
      var f = row.querySelector("form");
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var input = f.querySelector("input"), msg = f.querySelector(".nl-msg"), email = input.value.trim();
        if (!input.checkValidity() || !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email) || /\.[^.]$/.test(email)) { msg.textContent = "Please type a full email address, like name@company.com.au."; input.focus(); return; }
        subscribe(email, "Footer sign-up form", "");
        input.value = "";
        msg.textContent = CONFIG.preview
          ? "Thanks. Mega's newsletter hasn't started yet, so nothing has been sent to Mega. Your email address is saved on this device only."
          : "Thanks, your sign-up is saved. Every email will have an unsubscribe link.";
      });
    }
  }
  function subscribe(email, how, name) {
    var list = get(NEWS, []); if (!Array.isArray(list)) list = [];
    var low = email.toLowerCase();
    list = list.filter(function (x) { return x && String(x.email).toLowerCase() !== low; });
    list.unshift({ email: email, name: name || "", at: Date.now(), how: how, page: page });
    put(NEWS, list.slice(0, 50));
  }
  window.MegaNews = { subscribe: subscribe };

  /* ---------- quote form: privacy agreement and the marketing box ---------- */
  function formBoxes() {
    var f = document.getElementById("bookForm"); if (!f || f.querySelector('[name="agree"]')) return;
    var btn = f.querySelector('button[type="submit"]'); if (!btn) return;
    var wrap = btn.closest(".full") || btn;
    var a = el("label", "full chk", '<input type="checkbox" name="agree" required> <span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy notice</a>. Mega uses these details only to reply to me and quote for the work.</span>');
    var n = el("label", "full chk", '<input type="checkbox" name="news"> <span>Yes, send me occasional Mega Electrics news by email. I can unsubscribe any time.</span>');
    wrap.parentNode.insertBefore(a, wrap); wrap.parentNode.insertBefore(n, wrap);
    a.querySelector("input").addEventListener("change", function () {
      if (!this.checked) return; a.classList.remove("bad"); var e = f.querySelector(".chk-err"); if (e) e.remove();
    });
  }
  /* The site's own code says "Please add your name, phone and email." for any missing field: name the box when it is the only thing missing. */
  document.addEventListener("submit", function (ev) {
    var f = ev.target; if (!f || f.id !== "bookForm") return;
    var agree = f.querySelector('[name="agree"]'); if (!agree) return;
    var others = [].filter.call(f.querySelectorAll("input,select,textarea"), function (x) { return x !== agree && !x.checkValidity(); });
    if (!agree.checked) setTimeout(function () {
      var m = document.getElementById("formMsg"), lab = agree.closest("label");
      var text = others.length ? "Please add your name, phone and email, and tick the box to agree to the privacy notice." : "Please tick the box to agree to the privacy notice.";
      if (m) { m.className = others.length ? "err" : ""; m.textContent = others.length ? text : ""; }
      if (lab) {
        lab.classList.add("bad");
        var e = f.querySelector(".chk-err");
        if (!e) { e = el("p", "chk-err"); e.setAttribute("role", "alert"); lab.insertAdjacentElement("afterend", e); }
        e.textContent = "Tick this box to send your request.";
        if (!others.length) { lab.scrollIntoView({ block: "center" }); agree.focus({ preventScroll: true }); }
      }
    }, 0);
    else if (!others.length && f.querySelector('[name="news"]').checked) {
      var email = (f.querySelector('[name="email"]') || {}).value || "";
      if (email) subscribe(email.trim(), "Ticked the box on the quote form", (f.querySelector('[name="name"]') || {}).value || "");
    }
  }, true);

  /* ---------- visitor stats (only after Accept) ---------- */
  var view = null, timer = null, clickH = null;
  function size() { var w = window.innerWidth; return w < 600 ? "phone" : w < 1200 ? "laptop" : "wide"; }
  function saveView() {
    if (!view) return;
    var now = Date.now();
    if (view.visibleFrom) { view.ms += now - view.visibleFrom; view.visibleFrom = document.visibilityState === "visible" ? now : 0; }
    var s = get(STATS, null); if (!s || !Array.isArray(s.views)) s = { views: [], clicks: [] };
    var i = s.views.findIndex(function (v) { return v.id === view.id; });
    var rec = { id: view.id, page: view.page, hash: view.hash, at: view.at, ms: view.ms, depth: view.depth, size: view.size, region: view.region, country: view.country, tz: view.tz, ref: view.ref };
    if (i >= 0) s.views[i] = rec; else s.views.push(rec);
    s.views = s.views.slice(-300); s.clicks = (s.clicks || []).slice(-1500);
    put(STATS, s);
  }
  function addClick(ev) {
    if (!view) return;
    var d = document.documentElement, w = d.scrollWidth || window.innerWidth;
    var t = ev.target && ev.target.closest ? ev.target.closest("a,button,input,select,textarea,label,summary,[role=button]") : null;
    var s = get(STATS, null); if (!s || !Array.isArray(s.views)) s = { views: [], clicks: [] };
    s.clicks = (s.clicks || []);
    s.clicks.push({ page: view.page, hash: location.hash, x: +(ev.pageX / w).toFixed(4), y: Math.round(ev.pageY), w: window.innerWidth, size: view.size, at: Date.now(),
      what: t ? (t.getAttribute("aria-label") || t.textContent || t.name || t.tagName).trim().replace(/\s+/g, " ").slice(0, 40) : "" });
    s.clicks = s.clicks.slice(-1500);
    put(STATS, s);
  }
  function depth() { if (!view) return; var d = document.documentElement, b = (window.scrollY + window.innerHeight) / Math.max(1, d.scrollHeight); view.depth = Math.max(view.depth, Math.min(100, Math.round(b * 100))); }
  function start() {
    if (framed || !analyticsOn()) return;
    if (CONFIG.preview && !view) {
      var r = region();
      view = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), page: page, hash: location.hash, at: Date.now(), ms: 0, depth: 0, size: size(),
        region: r.region, country: r.country, tz: r.tz, ref: document.referrer ? (function () { try { var u = new URL(document.referrer); return u.host === location.host ? "this site" : u.host; } catch (e) { return ""; } })() : "direct",
        visibleFrom: document.visibilityState === "visible" ? Date.now() : 0 };
      depth(); saveView();
      clickH = addClick;
      document.addEventListener("click", clickH, true);
      window.addEventListener("scroll", depth, { passive: true });
      document.addEventListener("visibilitychange", vis);
      window.addEventListener("pagehide", saveView);
      setTimeout(saveView, 3000); timer = setInterval(saveView, 15000);
    }
    if (CONFIG.clarityId && !window.clarity) {
      (function (c, l, a, r, i) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; var t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; l.head.appendChild(t); })(window, document, "clarity", "script", CONFIG.clarityId);
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    }
    if (CONFIG.cloudflareToken && !document.querySelector("script[data-cf-beacon]")) {
      var s = document.createElement("script"); s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
      s.setAttribute("data-cf-beacon", JSON.stringify({ token: CONFIG.cloudflareToken })); document.head.appendChild(s);
    }
  }
  function vis() { if (!view) return; if (document.visibilityState === "visible") { view.visibleFrom = Date.now(); } else { saveView(); view.visibleFrom = 0; } }
  function stop() {
    if (view) { saveView(); view = null; }
    if (clickH) document.removeEventListener("click", clickH, true);
    window.removeEventListener("scroll", depth); document.removeEventListener("visibilitychange", vis); window.removeEventListener("pagehide", saveView);
    clearInterval(timer);
    try { localStorage.removeItem(STATS); } catch (e) {}
    if (window.clarity) window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
  }

  function ready() {
    footer(); formBoxes();
    // policy wording marked "not running yet" disappears once the real tools are switched on
    [].forEach.call(document.querySelectorAll("[data-off]"), function (e) {
      var k = e.getAttribute("data-off");
      if ((k === "clarity" && CONFIG.clarityId) || (k === "cf" && CONFIG.cloudflareToken) || (k === "tools" && CONFIG.clarityId && CONFIG.cloudflareToken)) e.hidden = true;
    });
    if (framed) return;
    if (!consent) banner(false); else start();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
