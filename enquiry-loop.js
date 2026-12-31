/* Mega preview add-on: enquiry loop (10 Dec 2026).
   The quote form and the fault form only open the visitor's email app. This file makes that a full loop:
   1. gives every request a reference number and puts it in the email that goes to Mega;
   2. keeps a copy of the request ON THIS DEVICE ONLY (browser storage), so the visitor can copy or download it;
   3. says when the chosen branch office is open, from the hours already on the page;
   4. lets the operations console demo (staff-demo.html) show the request at the top of Enquiries.
   This file sends nothing anywhere. When Mega's real back end is switched on, the server gives the reference
   instead: delete the console link (CONSOLE_LINK) and keep the rest, or remove the file. */
(function () {
  "use strict";
  var KEY = "mega_enq", MAX = 20;
  var CONSOLE_LINK = false;                       // PREVIEW ONLY: the link to the made-up staff console
  var PHONE = "1300 090 797", EMAIL = "info@megaelectrics.com";
  var IN_APP = !!(window.App && window.App.share);

  function load() { try { var l = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; } catch (e) { return false; } }
  function byId(id) { return document.getElementById(id); }
  function val(root, sel) { var el = root.querySelector(sel); return el ? String(el.value || "").trim() : ""; }
  function picked(root, name) { var el = root.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ""; }
  function newRef() { return "ME-" + String(30000 + (Math.floor(Date.now() / 1000) % 60000)); }
  function pageState() { var m = location.pathname.match(/(qld|nsw|vic)\.html$/); return m ? m[1].toUpperCase() : ""; }

  var STATE = { "Brisbane": "QLD", "Gold Coast": "QLD", "Sydney": "NSW", "Melbourne": "VIC" };
  var CARD = { "Brisbane": "Greater Brisbane", "Gold Coast": "Gold Coast", "Sydney": "Sydney", "Melbourne": "Melbourne" };
  var ZONE = { "Australia/Brisbane": "Queensland time", "Australia/Sydney": "Sydney time", "Australia/Melbourne": "Melbourne time" };
  var WHEN = { soon: "Within weeks", now: "Breakdown now", plan: "Planning a project" };
  var KIND = { elec: "Electrical fault on site", job: "Quote or current job", web: "Website or app problem", acc: "Accounts or invoice", other: "Something else" };
  var URG = { now: "Power off or unsafe", today: "Today", later: "Can wait" };

  /* Office hours for a branch, read from the branch cards already on the page (data-tz, data-h="7-16"). */
  function clock(h) { var m = Math.round((h % 1) * 60), n = Math.floor(h) % 12 || 12; return n + (m ? ":" + (m < 10 ? "0" : "") + m : "") + (h < 12 ? "am" : "pm"); }
  function office(branch) {
    var name = CARD[branch], out = null;
    if (!name) return null;
    [].forEach.call(document.querySelectorAll(".branch"), function (card) {
      var h3 = card.querySelector("h3"), hrs = card.querySelector(".hours[data-tz][data-h]");
      if (out || !h3 || !hrs || h3.textContent.trim() !== name) return;
      var span = hrs.dataset.h.split("-"), from = +span[0], to = +span[1];
      if (!(from >= 0) || !(to > from)) return;
      try {
        var parts = {}; new Intl.DateTimeFormat("en-AU", { timeZone: hrs.dataset.tz, weekday: "short", hour: "numeric", minute: "numeric", hour12: false })
          .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
        var mins = (+parts.hour % 24) * 60 + (+parts.minute);
        var open = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(parts.weekday) >= 0 && mins >= from * 60 && mins < to * 60;
        var zone = ZONE[hrs.dataset.tz] || "local time";
        out = open ? "The " + branch + " office is open now and closes at " + clock(to) + " (" + zone + ")."
                   : "The " + branch + " office is closed now. It opens weekdays at " + clock(from) + " (" + zone + ").";
      } catch (e) {}
    });
    return out;
  }

  function asText(r) {
    var L = ["Mega Electrics: " + (r.kind === "Quote" ? "quote request" : "report"), "Reference: " + r.ref, "Prepared: " + new Date(r.at).toLocaleString("en-AU"), ""];
    if (r.topic) L.push("About: " + r.topic);
    if (r.service) L.push("Service: " + r.service);
    if (r.branch) L.push("Nearest branch: " + r.branch + (r.st ? " (" + r.st + ")" : ""));
    if (r.when) L.push((r.kind === "Quote" ? "Timing: " : "Urgency: ") + r.when);
    if (r.site) L.push("Site: " + r.site);
    L.push("Name: " + (r.name || "-"));
    if (r.company) L.push("Company: " + r.company);
    L.push("Phone: " + (r.phone || "-"));
    if (r.email) L.push("Email: " + r.email);
    if (r.kind === "Quote" && r.agree) L.push("Privacy notice: agreed", "Marketing emails: " + (r.news ? "yes" : "no"));
    L.push("", "Details:", r.msg || "-", "", "Mega Electrics · " + PHONE + " (24/7 breakdown line) · " + EMAIL);
    return L.join("\r\n");
  }
  function toast(box, words) { var s = box.querySelector(".enq-said"); if (s) { s.textContent = words; } }
  function copy(text, box, ok) {
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select();
      var done = false; try { done = document.execCommand("copy"); } catch (e) {}
      ta.remove(); toast(box, done ? ok : "Couldn't copy here. Use Download a copy.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(box, ok); }, fallback);
    else fallback();
  }
  function download(r, box) {
    if (IN_APP) { window.App.share(asText(r)); return; }
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([asText(r)], { type: "text/plain;charset=utf-8" }));
    a.download = "Mega-Electrics-" + r.ref + ".txt";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast(box, "Saved to your downloads.");
  }

  function receipt(r, after) {
    var old = byId("enqReceipt"); if (old) old.remove();
    var quote = r.kind === "Quote", thing = quote ? "request" : "report";
    var box = document.createElement("div");
    box.id = "enqReceipt"; box.className = "enq-receipt"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite");
    var hours = quote && !r.urgent ? office(r.branch) : null;
    box.innerHTML =
      '<p class="enq-top"><span>Your reference</span><b class="enq-ref"></b></p>' +
      '<p><b>Not sent yet.</b> This preview only prepares the ' + (r.via === "text" ? "text" : "email") + '. It goes to Mega when you press send in your own ' + (r.via === "text" ? "messages" : "email") + ' app. A copy of your ' + thing + ' is saved on this ' + (IN_APP ? "phone" : "device") + ". Quote it if you call " + PHONE + ".</p>" +
      (r.urgent ? '<p class="enq-now"><b>Power off or unsafe? Call ' + PHONE + " now.</b> The line answers 24/7.</p>" : "") +
      (hours ? '<p class="enq-hours"></p>' : "") +
      '<p class="enq-help">No ' + (r.via === "text" ? "text" : "email") + " opened? Copy the " + thing + " and paste it into an email to " + EMAIL + ".</p>" +
      '<div class="enq-btns"><button type="button" class="enq-btn" data-enq="cp">Copy the ' + thing + "</button>" +
      '<button type="button" class="enq-btn" data-enq="dl">' + (IN_APP ? "Share a copy" : "Download a copy") + "</button></div>" +
      '<p class="enq-said" aria-live="polite"></p>' +
      (CONSOLE_LINK ? '<p class="enq-preview"><a href="staff-demo.html?from=form">Preview only: see this ' + thing + " arrive in the staff console</a></p>" : "");
    box.querySelector(".enq-ref").textContent = r.ref;
    if (hours) box.querySelector(".enq-hours").textContent = hours;
    box.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-enq]"); if (!b) return;
      if (b.dataset.enq === "dl") download(r, box); else copy(asText(r), box, "Copied. Paste it into an email or a message.");
    });
    after.insertAdjacentElement("afterend", box);
    if (box.scrollIntoView && !quote) box.scrollIntoView({ block: "end", behavior: "smooth" });
  }

  /* Save the request (or find the same one sent a moment ago) and return it with its reference. */
  function record(r) {
    var list = load(), sig = JSON.stringify([r.kind, r.topic, r.name, r.company, r.phone, r.email, r.service, r.branch, r.when, r.site, r.msg, r.news]);
    var last = list[0];
    if (last && last.sig === sig && Date.now() - last.at < 15 * 60000) { last.via = r.via; save(list); return last; }
    r.sig = sig; r.ref = newRef(); r.at = Date.now(); r.page = location.pathname.split("/").pop() || "index.html";
    list.unshift(r); save(list);
    return r;
  }
  /* Put the reference into a field just long enough for the site's own code to read it into the email or text. */
  function lend(field, ref, watch, extra) {
    if (!field) return;
    var orig = field.value, lent = (orig ? orig.replace(/\s+$/, "") + "\n\n" : "") + "Website reference: " + ref + (extra ? "\n" + extra : "");
    field.value = lent;
    var obs = null, timer = null;
    function back() { if (field.value === lent) field.value = orig; if (obs) obs.disconnect(); clearTimeout(timer); }
    if (watch && window.MutationObserver) { obs = new MutationObserver(back); obs.observe(watch, { childList: true, characterData: true, subtree: true, attributes: true }); timer = setTimeout(back, 8000); }
    else timer = setTimeout(back, 0);
  }

  var css = document.createElement("style");
  css.textContent =
    ".enq-receipt{grid-column:1/-1;margin:4px 0 0;padding:16px 18px;border-radius:12px;border:1px solid var(--line,#dde2ec);border-left:4px solid var(--orange,#fa842d);background:var(--surface,#f2f4f9);color:var(--ink,#2d2929);font:500 .95rem/1.5 var(--f-body,Inter,sans-serif);text-align:left}" +
    ".enq-receipt p{margin:0 0 8px}.enq-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}" +
    ".enq-top span{font-weight:700;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#5d6475)}" +
    ".enq-ref{font:700 1.35rem/1.2 var(--f-display,Sora,sans-serif);letter-spacing:.02em;font-variant-numeric:tabular-nums}" +
    ".enq-now{padding:10px 12px;border-radius:10px;background:rgba(180,35,24,.08);color:var(--err,#b42318)}" +
    ".enq-help{color:var(--muted,#5d6475)}" +
    ".enq-btns{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 4px}" +
    ".enq-btn{min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:700 .92rem/1 var(--f-body,Inter,sans-serif);cursor:pointer}" +
    ".enq-btn:hover,.enq-btn:focus-visible{background:var(--orange,#fa842d);border-color:var(--orange,#fa842d);color:var(--on-orange,#1a1206);outline:none}" +
    ".enq-said{margin:6px 0 0!important;font-weight:600;color:var(--ok,#1d7a3c)}.enq-said:empty{display:none}" +
    ".enq-preview{margin:6px 0 0!important;font-size:.88rem}.enq-preview a{color:inherit;text-decoration:underline;display:inline-block;padding:10px 0}" +
    "@media(max-width:600px){.enq-btn{flex:1 1 100%}}";
  document.head.appendChild(css);

  /* Quote form. Runs before the site's own submit code (capture on the document), and only when the form is complete. */
  document.addEventListener("submit", function (ev) {
    var f = ev.target;
    if (!f || f.id !== "bookForm") return;
    if (val(f, '[name="fax"]') || !f.checkValidity()) return;            // a bot, or the site's own code will ask for the missing parts
    var branch = val(f, '[name="branch"]'), when = val(f, '[name="when"]'), stageLabel = val(f, '[name="stage_label"]'), siteLoc = val(f, '[name="site_location"]');
    var r = record({ kind: "Quote", via: "email", name: val(f, '[name="name"]'), company: val(f, '[name="company"]'), phone: val(f, '[name="phone"]'),
      email: val(f, '[name="email"]'), service: val(f, '[name="service"]'), branch: branch, st: STATE[branch] || (branch === "Somewhere else" ? "" : pageState()),
      when: stageLabel || WHEN[when] || "", urgent: when === "now", site: siteLoc || "", link: val(f, '[name="tender_link"]'), msg: val(f, '[name="message"]'),
      agree: !!(f.querySelector('[name="agree"]') || {}).checked, news: !!(f.querySelector('[name="news"]') || {}).checked });
    var msg = byId("formMsg"), stamp = new Date(r.at).toLocaleString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
    var consent = f.querySelector('[name="agree"]')
      ? "Privacy notice: agreed (box ticked on the website form, " + stamp + ")\nMarketing emails: " + (r.news ? "YES, ticked the box on the website form, " + stamp : "no")
      : "";
    lend(f.querySelector('[name="message"]'), r.ref, msg, consent);
    setTimeout(function () { receipt(r, msg || f); }, 0);
  }, true);

  /* Fault form (the app's Report a fault sheet): the Send button and the Send as text button. */
  function fault(via) {
    var f = byId("faultForm"); if (!f) return;
    var what = val(f, "#fWhat"), site = val(f, "#fSite");
    if (!what && !site) return;                                         // nothing to keep yet
    var k = picked(f, "kind") || "elec", u = picked(f, "urg") || "now";
    var r = record({ kind: k === "elec" ? "Fault" : "General", via: via, topic: KIND[k] || "", name: val(f, "#fName"), phone: val(f, "#fTel"), site: site,
      st: pageState(), when: URG[u] || "", urgent: k === "elec" && u === "now", msg: what });
    lend(byId("fWhat"), r.ref, via === "email" ? byId("fNote") : null);
    setTimeout(function () { receipt(r, f.querySelector(".fsend") || byId("fNote") || f); }, 0);   // after the sticky send bar, not inside it
  }
  document.addEventListener("submit", function (ev) { if (ev.target && ev.target.id === "faultForm") fault("email"); }, true);
  document.addEventListener("click", function (ev) { if (ev.target && ev.target.closest && ev.target.closest("#fSms")) fault("text"); }, true);
})();
