/* Mega operations console: the Action Inbox (Wave 15).
   Routes every enquiry by branch and lane, holds mobilisation until the pre-start checks are done,
   and exports the queue (CSV) or one ticket (A4 job sheet).
   PREVIEW: everything stays in this browser. mega_enq = requests made on this device's website form
   (written by enquiry-loop.js, only read here). mega_ops_v1 = what staff did to each ticket.
   Nothing in this file talks to a server. staff-demo.html passes in its own helpers and data. */
window.MegaOpsInbox = function (x) {
  "use strict";
  var ENQ = x.ENQ, S = x.S, esc = x.esc, pill = x.pill, bt = x.bt, ico = x.ico;
  var KEY = "mega_ops_v1", WEB_KEY = "mega_enq", MIN = 6e4, HR = 36e5, PHONE = "1300 090 797";
  var SPAM = "Held as spam", STATES = ["New", "Estimating", "Mobilised", "Closed"];
  var BRANCH = { QLD: "Brisbane", NSW: "Sydney", VIC: "Melbourne" }, STS = ["QLD", "NSW", "VIC"];
  /* reply: hours to first response. Example targets only, shown as such on the page. */
  var LANES = {
    fault: { n: "24/7 HV Breakdown", s: "Breakdown", ic: "faults", reply: 1, who: function (st) { return st + " on-call electrician"; } },
    tender: { n: "Tender / Design & Construct", s: "Tender", ic: "pipe", reply: 24, who: function (st) { return st + " senior estimator"; } },
    shutdown: { n: "Planned Shutdown", s: "Shutdown", ic: "sched", reply: 4, who: function (st) { return st + " project manager"; } },
    workshop: { n: "Switchboard / Workshop", s: "Workshop", ic: "jobs", reply: 24, who: function () { return "Workshop lead"; } },
    general: { n: "General and careers", s: "General", ic: "enq", reply: 48, who: function () { return "Reception"; } }
  };
  var LK = Object.keys(LANES);
  var DESKS = {
    director: { n: "Ops Director", s: "All states", lanes: LK },
    branch: { n: "Branch Manager", s: "QLD / NSW / VIC", lanes: LK },
    estimator: { n: "Senior Estimator", s: "Tenders and workshop", lanes: ["tender", "workshop"] },
    dispatch: { n: "24/7 Fault Dispatch", s: "Breakdowns only", lanes: ["fault"] }
  };
  var CHECKS = [
    ["iso", "HV Isolation / Permit to Work", "Isolation points agreed, permit raised"],
    ["swms", "Site SWMS & Risk Assessment", "Written for this site and signed by the crew"],
    ["sld", "Drawings / Single-Line Diagram Checked", "Latest revision, matched to site"],
    ["crew", "Branch Crew & EWP/Plant Confirmed", "People, tickets, access gear and test gear"],
    ["access", "Client Induction & Access Verified", "Inductions booked, gate and contact confirmed"]
  ];

  var store = load(), openId = null;
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === "object" && s.t && typeof s.t === "object") return s; } catch (e) {}
    return { v: 1, t: {} };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { x.toast("This browser is blocking storage, so changes last until you close the page"); }
  }
  function desk() { return DESKS[S.desk] || DESKS.director; }
  function by() { return desk().n + " (demo)"; }
  function find(id) { return ENQ.filter(function (e) { return e.id === id; })[0]; }
  function when(t) { return new Date(t).toLocaleString("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
  function owner(e) { return e.who || (e.st || e.lane === "general" || e.lane === "workshop" ? LANES[e.lane].who(e.st) : "Pick a branch first"); }
  function branchName(st) { return BRANCH[st] ? BRANCH[st] + " (" + st + ")" : "No branch yet"; }
  function supervisor(e) { return BRANCH[e.st] ? BRANCH[e.st] + " branch supervisor" : "Set when a branch is picked"; }
  function safeLink(u) { return /^https?:\/\/[^\s"'<>]+$/i.test(u || "") ? u : ""; }
  function needsChecks(e) { return e.lane !== "general"; }
  function ready(e) { return CHECKS.filter(function (c) { return e.ready[c[0]]; }).length; }
  function span(ms) { var m = Math.max(1, Math.round(ms / MIN)); return m < 60 ? m + " min" : m < 2880 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " days"; }

  /* ---------- tickets ---------- */
  function laneOf(r) {
    var w = String(r.when || "").toLowerCase();
    if (r.kind === "Fault" || r.urgent) return "fault";
    if (r.kind !== "Quote") return "general";
    if (w.indexOf("shutdown") > -1) return "shutdown";
    return r.service === "Switchboards" ? "workshop" : "tender";
  }
  /* The website form adds "Drawings / tender link: ..." as its own last block, so the last match is the real one. */
  function lineOf(msg, label) {
    var hit = String(msg || "").split(/\r?\n/).filter(function (l) { return l.indexOf(label) === 0; }).pop();
    return hit ? hit.slice(label.length).trim() : "";
  }
  function str(v) { return typeof v === "string" || typeof v === "number" ? String(v) : ""; }
  function fromWeb(r) {
    var msg = str(r.msg), st = str(r.st);
    return { ref: str(r.ref), mine: 1, name: str(r.name) || "No name given", c: str(r.company), email: str(r.email) || "No email given", ph: str(r.phone), kind: str(r.kind) || "Request",
      st: BRANCH[st] ? st : "", status: "New", urgent: r.urgent ? 1 : 0, s: "web", at: Number(r.at) || Date.now(), lane: laneOf(r), scope: str(r.service) || str(r.topic), stage: str(r.when),
      site: str(r.site) || lineOf(msg, "Project site:"), link: str(r.link) || lineOf(msg, "Drawings / tender link:"), msg: msg || "No message." };
  }
  function prep(e) {
    e.at = e.at || Date.now() - (e.h || 0) * HR;
    e.h = Math.max(0, (Date.now() - e.at) / HR);
    e.lane = LANES[e.lane] ? e.lane : "general";
    e.ready = {}; e.notes = []; e.log = [];
    e.base = { status: e.status, st: e.st, lane: e.lane, who: e.who || "", out: e.out || "", ready: e.done || 0 };
    apply(e);
    return e;
  }
  /* Put the saved staff changes back on a ticket, checking each one: storage can be edited or out of date. */
  function apply(e) {
    var s = Object.prototype.hasOwnProperty.call(store.t, e.ref) ? store.t[e.ref] : null, b = e.base;
    s = s && typeof s === "object" ? s : {};
    e.status = STATES.indexOf(s.status) > -1 || s.status === SPAM ? s.status : b.status;
    e.st = BRANCH[s.st] ? s.st : b.st;
    e.lane = LANES[s.lane] ? s.lane : b.lane;
    e.who = typeof s.who === "string" ? s.who : b.who;
    e.out = typeof s.out === "string" ? s.out : b.out;
    e.resp = Number(s.resp) || (b.status !== "New" && e.r ? e.at + e.r * HR : 0);
    e.draft = typeof s.draft === "string" ? s.draft : "";
    e.notes = Array.isArray(s.notes) ? s.notes.filter(Boolean) : [];
    e.log = Array.isArray(s.log) ? s.log.filter(Boolean) : [];
    e.ready = {};
    CHECKS.forEach(function (c, i) {
      var r = s.ready && s.ready[c[0]];
      if (s.ready) { if (r && (r.s === "ok" || r.s === "na")) e.ready[c[0]] = r; }
      else if (i < b.ready) e.ready[c[0]] = { s: "ok", by: "Sample data", at: 0 };
    });
  }
  function change(e, words) {
    e.log.unshift({ at: Date.now(), by: by(), t: words }); e.log = e.log.slice(0, 40);
    keep(e);
    x.logIt(e.ref + ": " + words, by());
  }
  function keep(e) {
    store.t[e.ref] = { status: e.status, st: e.st, lane: e.lane, who: e.who, out: e.out, resp: e.resp, draft: e.draft, notes: e.notes.slice(0, 40), log: e.log, ready: e.ready };
    save();
  }
  function answered(e) { if (!e.resp) e.resp = Date.now(); }

  /* Bring in website requests that are not on the board yet. Returns the new ones, newest first. */
  function pull() {
    var list = [], got = [];
    try { list = JSON.parse(localStorage.getItem(WEB_KEY) || "[]"); } catch (e) {}
    if (!Array.isArray(list)) return got;
    list.slice(0, 20).reverse().forEach(function (r) {
      if (!r || !str(r.ref) || ENQ.some(function (e) { return e.ref === str(r.ref); })) return;
      var e = prep(fromWeb(r)); e.id = 1 + ENQ.reduce(function (m, q) { return Math.max(m, q.id || 0); }, 0);
      ENQ.unshift(e); got.unshift(e);
    });
    return got;
  }

  /* ---------- response clock and priority ---------- */
  function sla(e) {
    if (e.status === SPAM) return { t: "Held", tone: "", late: 0 };
    if (e.status !== "New") return { t: e.resp ? "Answered in " + span(e.resp - e.at) : "Answered", tone: "ok", late: 0 };
    var full = LANES[e.lane].reply * HR, left = e.at + full - Date.now();
    return left <= 0 ? { t: "Reply overdue " + span(-left), tone: "bad", late: 1 } : { t: "Reply in " + span(left), tone: left < full * 0.3 ? "warn" : "info", late: 0 };
  }
  function slaPill(e) { var s = sla(e); return '<span class="pill ' + s.tone + '" data-sla="' + e.id + '">' + s.t + "</span>"; }
  function why(e) {
    var s = sla(e);
    if (e.status === "New" && e.lane === "fault") return [s.late ? 100 : 90, s.late ? "Breakdown past its response target" : "Live breakdown, not dispatched yet", "bad"];
    if (s.late) return [70 + (e.must ? 5 : 0), "Past its response target", "bad"];
    if (!e.st && e.status !== "Closed" && e.lane !== "general") return [65, "Needs a branch before anyone can own it", "warn"];
    if (e.status === "New" && e.must) return [60, "Tier 1 client waiting for a reply", "warn"];
    if (e.status === "Mobilised" && needsChecks(e) && ready(e) < 5) return [50, "Crew mobilised with " + (5 - ready(e)) + " of 5 checks still open", "warn"];
    if (e.status === "Estimating" && needsChecks(e) && ready(e) === 5) return [30, "All 5 checks done, ready to mobilise", "ok"];
    return e.status === "New" ? [20, "New, waiting for a reply", ""] : [0, "", ""];
  }
  function rank(a, b) { return why(b)[0] - why(a)[0] || b.at - a.at; }

  /* ---------- the screen ---------- */
  function live(e) { return e.status !== "Closed" && e.status !== SPAM; }
  function inDesk(e) { return desk().lanes.indexOf(e.lane) > -1; }
  function inRegion(e) { return e.st ? x.inR(e.st) : S.region !== "INT"; }
  function queue() {
    return ENQ.filter(function (e) { return e.status !== SPAM && inDesk(e) && inRegion(e) && (S.lane === "all" || e.lane === S.lane) && (!S.tier1 || e.must); }).sort(rank);
  }
  function tog(act, label, on, cls) { return '<button class="bt ' + (cls || "") + (on ? " on" : "") + '" data-act="' + act + '" aria-pressed="' + !!on + '">' + label + "</button>"; }

  function matrix() {
    var cols = STS.slice(), base = ENQ.filter(function (e) { return live(e) && inDesk(e) && (!S.tier1 || e.must); });
    if (base.some(function (e) { return !e.st; })) cols.push("");
    return '<div class="card ob-mx"><div class="ch"><h2>Open work by state</h2><small>tap a number to filter</small></div><div class="ob-grid" style="--c:' + cols.length + '"><span></span>' +
      cols.map(function (st) { return '<span class="ob-h' + (S.region === st ? " now" : "") + '"><b>' + (st || "None") + "</b><small>" + (BRANCH[st] || "No branch") + "</small></span>"; }).join("") +
      desk().lanes.map(function (l) {
        return '<span class="ob-l">' + ico(LANES[l].ic) + "<span>" + esc(LANES[l].n) + "</span></span>" + cols.map(function (st) {
          var es = base.filter(function (e) { return e.lane === l && (e.st || "") === st; }), late = es.filter(function (e) { return sla(e).late; }).length;
          var name = es.length + " open, " + LANES[l].s + ", " + (BRANCH[st] || "no branch") + (late ? ", " + late + " overdue" : "");
          if (!st) return '<span class="ob-n z" aria-label="' + name + '"><b>' + es.length + "</b></span>";
          return '<button class="ob-n' + (es.length ? late ? " late" : "" : " z") + (S.region === st && S.lane === l ? " on" : "") + '" data-act="ocell:' + st + ":" + l + '" aria-label="' + name + '"><b>' + es.length + "</b>" + (late ? "<small>" + late + " late</small>" : "") + "</button>";
        }).join("");
      }).join("") + "</div></div>";
  }
  function doNext(q) {
    var top = q.filter(function (e) { return why(e)[0] >= 30; }).slice(0, 4);
    return '<div class="card fx"><div class="ch"><h2>Do these first</h2><small>sorted by risk</small></div><div class="ats">' + (top.map(function (e) {
      var w = why(e);
      return '<button class="at" data-act="eo:' + e.id + '"><span class="ic ' + w[2] + '">' + ico(LANES[e.lane].ic) + '</span><div><b class="ob-cut">' + esc(e.c || e.name) + '</b><span class="sm">' + w[1] + " · " + (e.st || "No branch") + "</span></div>" + ico("M9 6l6 6-6 6") + "</button>";
    }).join("") || '<div class="empty"><p>Nothing urgent in this view.</p></div>') + "</div></div>";
  }
  function dots(e) {
    if (!needsChecks(e)) return "<span></span>";
    var n = ready(e);
    return '<span class="ob-dots" aria-label="' + n + ' of 5 pre-start checks done">' + CHECKS.map(function (c) { return '<i class="' + (e.ready[c[0]] ? "d" : "") + '"></i>'; }).join("") + "<small>" + n + "/5</small></span>";
  }
  function cardOf(e) {
    return '<button class="ob-card ' + (why(e)[2] === "bad" ? "bad" : "") + '" data-act="eo:' + e.id + '"><span class="ob-r"><span class="ob-lane">' + ico(LANES[e.lane].ic) + LANES[e.lane].s + "</span>" + (e.mine ? pill("This device", "info") : e.must ? pill("Tier 1", "or") : e.out ? pill(e.out, e.out === "Won" ? "ok" : "") : "") + "</span><b>" + esc(e.c || e.name) + '</b><span class="ob-msg">' + esc(e.ai || e.msg) +
      '</span><span class="ob-r sm"><span>' + esc(e.ref) + " · " + (e.st ? BRANCH[e.st] : "<b>No branch</b>") + '</span><span class="ob-cut">' + esc(owner(e)) + '</span></span><span class="ob-r">' + slaPill(e) + dots(e) + "</span></button>";
  }
  function view() {
    var q = queue(), held = ENQ.filter(function (e) { return e.status === SPAM; }), liveQ = q.filter(live), n = function (f) { return liveQ.filter(f).length; };
    if (STATES.indexOf(S.col) < 0) S.col = "New";
    var late = n(function (e) { return sla(e).late; }), open5 = n(function (e) { return e.status === "Mobilised" && needsChecks(e) && ready(e) < 5; });
    return '<div class="ob-desks" role="group" aria-label="Choose whose desk to see">' + Object.keys(DESKS).map(function (k) { return '<button class="ob-desk' + (S.desk === k ? " on" : "") + '" data-act="odesk:' + k + '" aria-pressed="' + (S.desk === k) + '"><b>' + DESKS[k].n + "</b><span>" + DESKS[k].s + "</span></button>"; }).join("") + "</div>" +
      x.ks([["Open tickets", liveQ.length, S.region === "all" ? "all states" : branchName(S.region)], ["Past response target", late, late ? "answer these first" : "all inside target", "", late ? "bad" : ""],
        ["Tier 1 waiting", n(function (e) { return e.must && e.status === "New"; }), "never held as spam"], ["Checks still open", open5, "crew already mobilised", "", open5 ? "bad" : ""]]) +
      '<div class="g ob-two">' + matrix() + doNext(q) + "</div>" +
      '<div class="ob-bar"><div class="chips pick" role="group" aria-label="State">' + (S.desk === "branch" ? "" : tog("ost:all", "All states", S.region === "all")) + STS.map(function (st) { return tog("ost:" + st, st, S.region === st); }).join("") + "</div>" +
      '<div class="chips pick" role="group" aria-label="Lane">' + (desk().lanes.length > 1 ? tog("olane:all", "All lanes", S.lane === "all") + desk().lanes.map(function (l) { return tog("olane:" + l, LANES[l].s, S.lane === l); }).join("") : "") + tog("otier:x", "Tier 1 only", S.tier1) + "</div></div>" +
      '<div class="ob-tabs" role="group" aria-label="Ticket state">' + STATES.map(function (s) { return tog("ocol:" + s, s + " <span>" + q.filter(function (e) { return e.status === s; }).length + "</span>", S.col === s); }).join("") + "</div>" +
      '<div class="ob-board">' + STATES.map(function (s) {
        var es = q.filter(function (e) { return e.status === s; });
        return '<section class="ob-col' + (S.col === s ? " on" : "") + '" aria-label="' + s + '"><h3>' + s + " <span>" + es.length + "</span></h3>" + (es.map(cardOf).join("") || '<p class="sm ob-none">Nothing here.</p>') + "</section>";
      }).join("") + "</div>" +
      (held.length ? '<details class="card ob-held"><summary>Held as spam (' + held.length + ')</summary><div class="ats">' + held.map(function (e) { return '<button class="at" data-act="eo:' + e.id + '"><div><b>' + esc(e.c || e.name) + '</b><span class="sm">' + esc(e.msg) + "</span></div>" + pill("Held") + "</button>"; }).join("") + "</div></details>" : "") +
      '<p class="note">Sample tickets, plus any request you send from this website on this device. Response targets are examples: Mega sets its own. Your changes stay in this browser.</p>';
  }

  /* ---------- one ticket ---------- */
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? " selected" : "") + ">" + esc(label) + "</option>"; }
  function nextStep(e) {
    if (e.status === SPAM) return bt("est:New", "Not spam, put it in New", "pr");
    if (e.status === "New" && e.lane === "fault") return bt("est:Mobilised", "Dispatch crew", "pr");
    if (e.status === "New" && e.lane !== "general") return bt("est:Estimating", "Start estimating", "pr");
    if (e.status === "Estimating" && e.lane !== "general") return bt("est:Mobilised", "Mobilise crew", "pr");
    return e.status === "Closed" ? bt("est:New", "Reopen", "pr") : bt("est:Closed", "Close ticket", "pr");
  }
  function checksHtml(e) {
    if (!needsChecks(e)) return "";
    var n = ready(e);
    return '<section class="ob-ready' + (n === 5 ? " all" : "") + '" id="obReady" aria-label="Pre-start readiness"><div class="ch"><h3>Pre-start safety and readiness</h3><b class="ob-of">' + n + " of 5</b></div>" + '<div class="pb"><i style="width:' + n * 20 + '%"></i></div>' +
      CHECKS.map(function (c) {
        var r = e.ready[c[0]], na = r && r.s === "na";
        return '<div class="ob-ck' + (r ? " d" : "") + '"><label><input type="checkbox" data-act="ock:' + c[0] + '"' + (r && !na ? " checked" : "") + "><span><b>" + esc(c[1]) + '</b><span class="sm">' + (r ? (na ? "Not needed" : "Ready") + " · " + esc(r.by) + (r.at ? ", " + when(r.at) : "") : c[2]) + "</span></span></label>" + tog("ona:" + c[0], "Not needed", na) + "</div>";
      }).join("") + '<p class="sm">' + (e.lane === "fault" ? "A breakdown crew can be dispatched first. The checks are finished on site before work starts." : "The crew cannot be mobilised until all five are ready or marked not needed.") + " This is a reminder list. It does not replace Mega's own permits, SWMS or isolation procedures.</p></section>";
  }
  function ticket(e) {
    var link = safeLink(e.link);
    return '<div class="dr-h"><span class="sm">' + esc(e.ref) + " · " + esc(e.kind) + " · received " + when(e.at) + "</span>" + bt("close:x", "Close") + "</div><h2>" + esc(e.c || e.name) + '</h2><div class="chips">' + pill(e.status, e.status === "Closed" ? "" : "info") + slaPill(e) + pill(LANES[e.lane].n) + (e.must ? pill("Tier 1 client", "or") : "") + (e.mine ? pill("From this device", "info") : "") + "</div>" +
      '<p class="q ob-full">' + esc(e.msg) + "</p>" +
      (e.ai ? '<div class="ai"><b>AI summary</b> (check before acting): ' + esc(e.ai) + "<br><b>Suggested urgency:</b> " + esc(e.urg) + "</div>" : "") +
      '<div class="chips ob-acts">' + nextStep(e) + bt("oprint:x", "Print job sheet") + bt("eas:me", "Assign to me") + "</div>" + checksHtml(e) +
      '<h3>Who has it</h3><div class="ob-form"><label>Branch<select data-ob="st">' + (e.st ? "" : opt("", "Pick a branch", "")) + STS.map(function (s) { return opt(s, branchName(s), e.st); }).join("") + '</select></label><label>Lane<select data-ob="lane">' + LK.map(function (l) { return opt(l, LANES[l].n, e.lane); }).join("") + "</select></label></div>" +
      '<dl class="kv"><dt>Supervisor</dt><dd>' + esc(supervisor(e)) + "</dd><dt>Owner</dt><dd>" + esc(owner(e)) + "</dd><dt>Contact</dt><dd>" + esc(e.name) + "<br>" + esc(e.ph || "No phone") + "<br>" + esc(e.email) + "</dd>" +
      (e.scope ? "<dt>Service</dt><dd>" + esc(e.scope) + "</dd>" : "") + (e.stage ? "<dt>Stage</dt><dd>" + esc(e.stage) + "</dd>" : "") + "<dt>Site</dt><dd>" + esc(e.site || "Not given") + "</dd><dt>Drawings</dt><dd>" + (link ? '<a class="lnk ob-link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(link) + "</a>" : esc(e.link || "None sent")) + "</dd></dl>" +
      '<h3>Ticket state</h3><div class="chips ob-wrap">' + STATES.map(function (s) { return tog("est:" + s, s, e.status === s); }).join("") + "</div>" +
      (e.lane === "general" || e.lane === "fault" ? "" : '<h3>Quote result</h3><div class="chips ob-wrap">' + ["Quoted", "Won", "Lost"].map(function (s) { return tog("eout:" + s, s, e.out === s); }).join("") + bt("etn:x", "Turn into a tender") + "</div>") +
      '<h3>Team notes</h3><textarea id="enqNoteInput" aria-label="Note" placeholder="Add a note for the team"></textarea><div class="chips">' + bt("enote:save", "Save note") + bt("edraft:x", e.draftOpen ? "Hide draft" : "Draft reply") + "</div>" +
      (e.notes.length ? '<div class="notes-list">' + e.notes.map(function (n) { return '<div class="note-item"><small>' + esc(n.by) + " · " + when(n.at) + "</small>" + esc(n.t) + "</div>"; }).join("") + "</div>" : "") +
      (e.draftOpen ? '<div class="draft-box"><b>Draft reply (preview only, nothing is sent)</b><textarea id="enqDraft" aria-label="Draft reply">' + esc(e.draft || draftFor(e)) + '</textarea><div class="chips">' + bt("ecopy:x", "Copy draft") + "</div></div>" : "") +
      '<h3>History</h3><ul class="ob-log">' + e.log.map(function (l) { return "<li><time>" + when(l.at) + "</time><span>" + esc(l.t) + " <small>" + esc(l.by) + "</small></span></li>"; }).join("") + "<li><time>" + when(e.at) + "</time><span>" + (e.mine ? "Sent from the website on this device" : "Received (sample)") + "</span></li></ul>";
  }
  function draftFor(e) { return "Hi " + e.name + ",\n\nThanks for contacting Mega Electrics regarding " + e.ref + ". Our " + (BRANCH[e.st] || "operations") + " team has received your enquiry and will follow up shortly.\n\nFor urgent 24/7 electrical breakdowns, please call " + PHONE + " immediately.\n\nRegards,\nMega Electrics"; }
  function paint(e, fresh) {
    var d = document.getElementById("drawer"), y = d.scrollTop, f = document.activeElement, sel = "";
    if (d.contains(f)) sel = f.dataset.act ? '[data-act="' + f.dataset.act + '"]' : f.dataset.ob ? '[data-ob="' + f.dataset.ob + '"]' : "";
    var note = document.getElementById("enqNoteInput"), typed = !fresh && note ? note.value : "";
    x.openDrawer(ticket(e), fresh);
    if (typed) document.getElementById("enqNoteInput").value = typed;
    if (!fresh) { d.scrollTop = y; var again = (sel && d.querySelector(sel)) || d.querySelector(".ob-acts .bt"); if (again) again.focus({ preventScroll: true }); }
  }
  function open(id) { var e = find(id); if (!e) return; openId = id; S.view = "enq"; x.show(); paint(e, true); }
  function redraw(e) { x.show(); paint(e); }
  function current() { var d = document.getElementById("drawer"); return d.classList.contains("open") ? find(openId) : null; }

  function setState(e, to) {
    if (to === e.status) return;
    if (to === "Mobilised" && !e.st) { x.toast("Pick a branch first"); var s = document.querySelector('#drawer [data-ob="st"]'); if (s) s.focus(); return; }
    if (to === "Mobilised" && needsChecks(e) && e.lane !== "fault" && ready(e) < 5) {
      x.toast((5 - ready(e)) + " of 5 checks to finish before the crew goes");
      var r = document.getElementById("obReady"); if (r) { r.scrollIntoView({ block: "center" }); r.classList.add("nudge"); setTimeout(function () { r.classList.remove("nudge"); }, 1600); }
      return;
    }
    var was = e.status; e.status = to; if (to !== "New" && to !== SPAM) answered(e);
    S.col = to; change(e, was + " to " + to); redraw(e);
    x.toast(to === "Mobilised" && e.lane === "fault" && ready(e) < 5 ? "Dispatched. Finish the checks on site" : e.ref + " is now " + to);
  }

  /* ---------- exports ---------- */
  function csv(rows) { return "\uFEFF" + rows.map(function (r) { return r.map(x.csvCell).join(","); }).join("\r\n"); }
  function queueCsv() {
    var iso = function (t) { return t ? new Date(t).toISOString() : ""; };
    return csv([["Reference", "Record type", "Received (UTC)", "Client", "Contact", "Phone", "Email", "State", "Branch", "Supervisor", "Owner", "Lane", "Ticket state", "Quote result", "Tier 1", "Response target (hours)", "First response (UTC)", "Response status", "Site", "Drawings link"]
      .concat(CHECKS.map(function (c) { return c[1]; }), ["Checks done", "Enquiry", "Notes", "History"])].concat(queue().map(function (e) {
      return [e.ref, e.mine ? "Test request from this device" : "Sample data", iso(e.at), e.c, e.name, e.ph, e.email, e.st, BRANCH[e.st] || "", supervisor(e), owner(e), LANES[e.lane].n, e.status, e.out, e.must ? "Yes" : "No", LANES[e.lane].reply, iso(e.resp), sla(e).t, e.site || "", e.link || ""]
        .concat(CHECKS.map(function (c) { var r = e.ready[c[0]]; return !needsChecks(e) ? "" : !r ? "Open" : r.s === "na" ? "Not needed" : "Ready"; }), [needsChecks(e) ? ready(e) + " of 5" : "", e.msg,
          e.notes.map(function (n) { return iso(n.at) + " " + n.by + ": " + n.t; }).join(" | "), e.log.map(function (l) { return iso(l.at) + " " + l.by + ": " + l.t; }).join(" | ")]);
    })));
  }
  function exportCsv() {
    var n = queue().length, text = queueCsv();
    if (window.App && window.App.share) {              /* the app's share box cuts text at 4,000 characters */
      if (text.length > 4000) x.toast("Too much to share from the app. Filter to fewer tickets, or export on the website"); else window.App.share(text);
      return;
    }
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = "mega-action-inbox-" + (S.region === "all" ? "all-states" : S.region.toLowerCase()) + "-preview.csv";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    x.logIt("Exported " + n + " tickets to CSV", by()); x.toast(n + " tickets exported (preview data)");
  }
  function cut(t, n) { return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + (n > 100 ? " ... (full text is on the ticket)" : " ...") : t; }
  /* One A4 page. Long customer text is shortened so the sign-off boxes always stay on it. */
  function sheet(e) {
    var row = function (a, b) { return "<div><dt>" + a + "</dt><dd>" + esc(b) + "</dd></div>"; }, note = e.notes[0];
    return '<div class="ds-mark" aria-hidden="true">PROTOTYPE</div><header><img src="brand/logo-mark.png" alt="Mega Electrics"><div><h1>Job mobilisation sheet</h1><p>' + esc(e.ref) + " · " + esc(LANES[e.lane].n) + '</p></div><div class="ds-call"><small>24/7 dispatch</small><b>' + PHONE + "</b></div></header>" +
      '<p class="ds-proto"><b>Prototype.</b> ' + (e.mine ? "Made from a test request on this device." : "Every name and detail on this sheet is made up.") + " Not a live work order.</p>" +
      '<dl class="ds-grid">' + row("Client", cut(e.c || "Private enquiry", 64)) + row("Site", cut(e.site || "Not given", 64)) + row("Branch", branchName(e.st)) + row("Supervisor", supervisor(e)) + row("Contact", cut(e.name + (e.ph ? ", " + e.ph : ""), 64)) + row("Owner", owner(e)) + row("Ticket state", e.status) + row("Received", when(e.at)) + "</dl>" +
      "<h2>Scope</h2><p class=\"ds-scope\">" + esc(cut(e.msg, 700)) + "</p><h2>Drawings</h2><p class=\"ds-link\">" + esc(cut(e.link || "None sent. Get the current single-line diagram before mobilising.", 220)) + "</p>" +
      (needsChecks(e) ? "<h2>Pre-start readiness: " + ready(e) + " of 5</h2><table><tbody>" + CHECKS.map(function (c) { var r = e.ready[c[0]]; return '<tr><td class="ds-box">' + (r ? r.s === "na" ? "N/A" : "&#10003;" : "") + "</td><td><b>" + esc(c[1]) + "</b><br>" + c[2] + '</td><td class="ds-by">' + (r ? esc(r.by) + (r.at ? "<br>" + when(r.at) : "") : "Still open") + "</td></tr>"; }).join("") + "</tbody></table><p class=\"ds-stop\">Do not start work until every line is ticked or marked not needed.</p>" : "") +
      (note ? "<h2>Latest note</h2><p class=\"ds-note\">" + esc(cut(note.t, 240)) + "</p>" : "") +
      '<div class="ds-sign"><div>Supervisor, name and signature</div><div>Crew leader, name and signature</div><div>Date and time</div></div>' +
      "<footer>Printed " + when(Date.now()) + ". This sheet supports Mega's own permits, SWMS and isolation procedures and does not replace them.</footer>";
  }
  function printSheet(e) {
    if (window.App && window.App.share) {
      window.App.share(["MEGA ELECTRICS JOB SHEET (PROTOTYPE)", e.ref + " · " + LANES[e.lane].n, "Client: " + (e.c || e.name), "Branch: " + branchName(e.st), "Site: " + (e.site || "Not given"), "Drawings: " + (e.link || "None sent"), "Checks: " + (needsChecks(e) ? ready(e) + " of 5" : "Not needed"), "", e.msg, "", "24/7 dispatch " + PHONE].join("\n"));
      return;
    }
    var d = document.getElementById("dossier"); if (!d) { d = document.createElement("section"); d.id = "dossier"; document.body.appendChild(d); }
    d.innerHTML = sheet(e); document.body.classList.add("print-dossier");
    var done = function () { document.body.classList.remove("print-dossier"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    x.logIt("Printed the job sheet for " + e.ref, by());
    var img = d.querySelector("img"), go = function () { window.print(); };
    if (img.complete) go(); else { img.onload = img.onerror = go; }
  }

  /* ---------- clicks: returns true when this file handled it ---------- */
  function setDesk(k) {
    S.desk = DESKS[k] ? k : "director"; S.lane = "all"; S.tier1 = false; store.desk = S.desk; save();
    if (S.desk === "branch") { if (!BRANCH[S.region]) x.setRegion("QLD"); } else x.setRegion("all");
  }
  function act(k, v, a) {
    if (k === "eo") { x.closeAll(); open(Number(v)); return true; }
    if (k === "ocsv") { exportCsv(); return true; }
    if (/^(odesk|ost|olane|otier|ocol|ocell)$/.test(k)) {
      if (k === "odesk") setDesk(v);
      else if (k === "ost") x.setRegion(v);
      else if (k === "olane") S.lane = v;
      else if (k === "otier") S.tier1 = !S.tier1;
      else if (k === "ocol") S.col = v;
      else { var same = S.region === v && S.lane === a[2]; x.setRegion(same && S.desk !== "branch" ? "all" : v); S.lane = same ? "all" : a[2]; }
      x.show();
      var b = document.querySelector('#view [data-act="' + a.join(":") + '"]'); if (b) b.focus({ preventScroll: true });
      return true;
    }
    if (!/^(est|eas|eout|etn|enote|edraft|ecopy|ock|ona|oprint)$/.test(k)) return false;
    var e = current(); if (!e) return true;
    if (k === "est") setState(e, a.slice(1).join(":"));
    else if (k === "eas") { e.who = by(); change(e, "Assigned to " + e.who); redraw(e); x.toast("Assigned to you"); }
    else if (k === "eout") { e.out = e.out === v ? "" : v; if (e.out) answered(e); change(e, e.out ? "Quote result: " + e.out : "Quote result cleared"); redraw(e); }
    else if (k === "etn") { x.toTender(e, by()); change(e, "Turned into a tender"); x.closeAll(); S.view = "pipe"; x.show(); x.toast("Added to the pipeline as a lead"); }
    else if (k === "enote") {
      var ni = document.getElementById("enqNoteInput"), txt = ni.value.trim(); if (!txt) { x.toast("Type a note first"); ni.focus(); return true; }
      e.notes.unshift({ at: Date.now(), by: by(), t: txt.slice(0, 1000) }); ni.value = ""; change(e, "Note added"); redraw(e); x.toast("Note saved on this device");
    }
    else if (k === "edraft") { e.draftOpen = !e.draftOpen; paint(e); }
    else if (k === "ecopy") x.copyText(document.getElementById("enqDraft").value);
    else if (k === "oprint") printSheet(e);
    else {
      var c = CHECKS.filter(function (q) { return q[0] === v; })[0], want = k === "ona" ? "na" : "ok", had = e.ready[v];
      if (had && had.s === want) delete e.ready[v]; else e.ready[v] = { s: want, by: by(), at: Date.now() };
      change(e, c[1] + ": " + (e.ready[v] ? want === "na" ? "not needed" : "ready" : "open again")); redraw(e);
    }
    return true;
  }
  document.addEventListener("change", function (ev) {
    var f = ev.target.dataset && ev.target.dataset.ob, e = f && current(); if (!e) return;
    var v = ev.target.value; if (f === "st" ? !BRANCH[v] : !LANES[v]) return;
    e[f] = v; e.who = "";                                   /* a new branch or lane means a new owner */
    change(e, f === "st" ? "Routed to " + branchName(v) : "Lane set to " + LANES[v].n); redraw(e);
    x.toast("Now with " + owner(e));
  });
  document.addEventListener("input", function (ev) { var e = ev.target.id === "enqDraft" && current(); if (e) { e.draft = ev.target.value; keep(e); } });

  /* ---------- keep in step with other tabs ---------- */
  function arrive() {
    var got = pull(); if (!got.length) return;
    x.arrived(); if (S.view === "enq" || S.view === "dash") x.show(); else x.nav();
    x.toast(got.length === 1 ? "New website request " + got[0].ref : got.length + " new website requests");
  }
  window.addEventListener("storage", function (ev) {
    if (ev.key === WEB_KEY) arrive();
    else if (ev.key === KEY || ev.key === null) {
      store = load(); ENQ.forEach(apply); if (S.view === "enq" || S.view === "dash") x.show();
      var e = current(), f = document.activeElement; if (e && !(f && f.tagName === "TEXTAREA")) paint(e);
    }
  });
  window.addEventListener("pageshow", function (ev) { if (ev.persisted) arrive(); });
  setInterval(function () {
    [].forEach.call(document.querySelectorAll("[data-sla]"), function (p) { var e = find(Number(p.dataset.sla)); if (e) { var s = sla(e); p.className = "pill " + s.tone; p.textContent = s.t; } });
  }, 30000);

  ENQ.forEach(prep); ENQ.forEach(function (e, i) { e.id = i + 1; });
  S.desk = DESKS[store.desk] ? store.desk : "director"; S.lane = "all"; S.tier1 = false; S.col = "New";
  var mine = pull();
  return {
    view: view, act: act, open: open, setDesk: setDesk, mine: mine,
    isOpen: function (e) { return e.status !== "Closed" && e.status !== SPAM; },
    forRole: function (r) { if (r === "estimator") setDesk("estimator"); else if (r === "manager") setDesk("branch"); },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
};
