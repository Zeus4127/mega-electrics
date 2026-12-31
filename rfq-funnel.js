/* Mega Electrics Dual-Track Commercial Funnel & Guided 4-Step Job-Ticket RFQ (Wave 14A).
   Track A: 24/7 Urgent Fault (Call-First 1300 090 797 + offline-cached MegaElectrics-24-7.vcf, never SMS to 1300).
   Track B: Guided 4-Step Job-Ticket RFQ synced with #bookForm, enquiry-loop.js, and mega-trust.js.
   100% honest prototype disclosure on static hosting (never fakes live delivery). */
(function () {
  "use strict";

  var DISCIPLINES = [
    { label: "High Voltage (up to 33 kV)", val: "High voltage" },
    { label: "Switchboards", val: "Switchboards" },
    { label: "Industrial & Tunnelling", val: "Tunnelling and mining" },
    { label: "Industrial Plant", val: "Industrial" },
    { label: "Commercial Electrical", val: "Commercial" },
    { label: "Fibre & Comms", val: "Fibre optics" },
    { label: "Cable Handling", val: "Cable handling" },
    { label: "24/7 Maintenance", val: "Maintenance" }
  ];

  var STATES = [
    { label: "QLD — Brisbane", val: "Brisbane", st: "QLD" },
    { label: "QLD — Gold Coast", val: "Gold Coast", st: "QLD" },
    { label: "NSW — Sydney", val: "Sydney", st: "NSW" },
    { label: "VIC — Melbourne", val: "Melbourne", st: "VIC" },
    { label: "Other / Multi-State", val: "Somewhere else", st: "AU" }
  ];

  var STAGES = [
    { label: "Active tender / pricing due", val: "soon", note: "Active tender / pricing due" },
    { label: "Upcoming project (1–3 months)", val: "plan", note: "Upcoming project (1–3 months)" },
    { label: "Immediate works / shutdown", val: "soon", note: "Immediate works / shutdown", shutdownHint: true },
    { label: "General capability enquiry", val: "plan", note: "General capability enquiry" }
  ];

  function pageDefaultBranch() {
    var m = location.pathname.match(/(qld|nsw|vic)\.html$/i);
    if (!m) return null;
    var s = m[1].toLowerCase();
    return s === "qld" ? "Brisbane" : s === "nsw" ? "Sydney" : "Melbourne";
  }

  function enhanceHeroAndMbar() {
    // 1. Add offline 24/7 vCard button cleanly to Hero CTAs (non-intrusive secondary link)
    var ctas = document.querySelector(".hero .ctas");
    if (ctas && !ctas.querySelector(".vcf-hero")) {
      var a = document.createElement("a");
      a.className = "btn vcf-hero";
      a.href = "MegaElectrics-24-7.vcf";
      a.setAttribute("download", "MegaElectrics-24-7.vcf");
      a.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>Save 24/7 contact (.vcf)';
      ctas.appendChild(a);
    }

    // 2. Add compact offline vCard button to mobile bottom bar (.mbar) beside Call now (never SMS to 1300)
    var mbar = document.querySelector(".mbar");
    if (mbar && !mbar.querySelector(".mbar-vcf")) {
      var callBtn = mbar.querySelector('a[href^="tel:"]');
      var v = document.createElement("a");
      v.className = "mbar-vcf";
      v.href = "MegaElectrics-24-7.vcf";
      v.setAttribute("download", "MegaElectrics-24-7.vcf");
      v.setAttribute("aria-label", "Save 24/7 Mega Electrics contact card offline");
      v.textContent = "Save .vcf";
      if (callBtn && callBtn.parentNode) {
        callBtn.parentNode.insertBefore(v, callBtn);
      } else {
        mbar.appendChild(v);
      }
    }

    // 3. Ensure SMS to 1300 090 797 is strictly disabled/hidden everywhere
    var sms = document.getElementById("fEmText");
    if (sms) {
      sms.hidden = true;
      sms.setAttribute("aria-hidden", "true");
    }
  }

  function enhanceContactFunnel() {
    var sec = document.getElementById("contact");
    var form = document.getElementById("bookForm");
    if (!sec || !form || sec.querySelector(".dt-bar")) return;

    var fSvc = document.getElementById("fSvc");
    var fWhere = document.getElementById("fWhere");
    var fWhen = document.getElementById("fWhen");
    var sumText = document.getElementById("sumText");

    // State pages list only their own branches. Add the rest, or choosing another state's chip leaves the branch blank in the email.
    if (fWhere) STATES.forEach(function (s) {
      if (![].some.call(fWhere.options, function (o) { return o.value === s.val; })) fWhere.add(new Option(s.val, s.val));
    });

    // Pre-select branch on QLD/NSW/VIC pages if default
    var defBranch = pageDefaultBranch();
    if (defBranch && fWhere) fWhere.value = defBranch;

    // 1. Insert crisp Dual-Track Commercial Switcher above .contact
    var contactGrid = sec.querySelector(".contact");
    var bar = document.createElement("div");
    bar.className = "dt-bar";
    bar.setAttribute("aria-label", "Choose fault call or commercial RFQ");
    bar.innerHTML =
      '<div class="dt-card dt-fault">' +
        '<span class="dt-tag">Track A · 24/7 Urgent Fault</span>' +
        '<h3>Power off or unsafe on site? Call first.</h3>' +
        '<p>Voice dispatch across QLD, NSW &amp; VIC. Save the offline vCard once for basements &amp; switchyards (1300 numbers do not accept SMS).</p>' +
        '<div class="dt-acts">' +
          '<a class="btn" href="tel:1300090797">Call 1300 090 797</a>' +
          '<a class="btn line dt-vcf" href="MegaElectrics-24-7.vcf" download="MegaElectrics-24-7.vcf">Save 24/7 contact (.vcf)</a>' +
        '</div>' +
      '</div>' +
      '<div class="dt-card dt-rfq">' +
        '<span class="dt-tag">Track B · Commercial &amp; Industrial RFQ</span>' +
        '<h3>Guided 4-Step Job Ticket (~45 sec)</h3>' +
        '<p>Tap Discipline, State, and Tender Stage below, then add your contact and optional Drive, Aconex, or Procore drawings link.</p>' +
        '<div class="dt-acts">' +
          '<a class="btn navy" href="#rfq-wizard">Start 4-step RFQ ↓</a>' +
        '</div>' +
      '</div>';

    if (contactGrid && contactGrid.parentNode) {
      contactGrid.parentNode.insertBefore(bar, contactGrid);
      var dupBtn = sec.querySelector('.head a[href="#rfq-wizard"]');
      if (dupBtn && dupBtn.parentNode) dupBtn.parentNode.hidden = true;
    }

    // 2. Build Guided 4-Step Job-Ticket RFQ panel inside #bookForm (preserving every original field!)
    var state = {
      discipline: fSvc ? fSvc.value : "High voltage",
      branch: fWhere ? fWhere.value : "Brisbane",
      stageIdx: 0,
      breakdownNow: !!(fWhen && fWhen.value === "now"),
      site: "",
      docLink: ""
    };

    function currentStage() {
      if (state.breakdownNow) {
        return { label: "Breakdown now", val: "now", note: "Breakdown now", urgent: true };
      }
      return STAGES[state.stageIdx] || STAGES[0];
    }

    // M4: Hide the 3 duplicate dropdown rows once 4-step chips load (kept in DOM as no-JS fallback + synced for FormData/scripts)
    [fSvc, fWhere, fWhen].forEach(function (sel) {
      var lab = sel && sel.closest("label");
      if (lab) {
        lab.classList.add("rfq-fallback-select");
        lab.hidden = true;
        lab.setAttribute("aria-hidden", "true");
      }
    });

    // Hidden input carrying the exact stage label for enquiry-loop.js & FormData (M2/M3)
    var fStageLabel = form.querySelector('input[name="stage_label"]');
    if (!fStageLabel) {
      fStageLabel = document.createElement("input");
      fStageLabel.type = "hidden";
      fStageLabel.name = "stage_label";
      fStageLabel.id = "fStageLabel";
      form.appendChild(fStageLabel);
    }

    var wiz = document.createElement("div");
    wiz.id = "rfq-wizard";
    wiz.className = "full rfq-wiz";
    wiz.innerHTML =
      '<div class="rfq-steps" aria-label="4-step RFQ progress">' +
        '<span class="on"><b>1</b> Discipline</span>' +
        '<span class="on"><b>2</b> State &amp; site</span>' +
        '<span class="on"><b>3</b> Stage</span>' +
        '<span><b>4</b> Contact &amp; link</span>' +
      '</div>' +
      '<div class="rfq-blk">' +
        '<p class="rfq-q"><b>Step 1 — Discipline</b> <span>Tap one scope</span></p>' +
        '<div class="rfq-chips" data-rfq-group="disc" role="group" aria-label="Discipline">' +
          DISCIPLINES.map(function (d) {
            return '<button type="button" class="rfq-chip" data-disc="' + d.val + '" aria-pressed="' + (d.val === state.discipline ? "true" : "false") + '">' + d.label + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="rfq-blk">' +
        '<p class="rfq-q"><b>Step 2 — State &amp; branch</b> <span>Routes to local estimators</span></p>' +
        '<div class="rfq-chips" data-rfq-group="state" role="group" aria-label="State and branch">' +
          STATES.map(function (s) {
            return '<button type="button" class="rfq-chip" data-branch="' + s.val + '" aria-pressed="' + (s.val === state.branch ? "true" : "false") + '">' + s.label + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="rfq-blk">' +
        '<p class="rfq-q"><b>Step 3 — Urgency / tender stage</b></p>' +
        '<div class="rfq-chips" data-rfq-group="stage" role="group" aria-label="Urgency or tender stage">' +
          STAGES.map(function (st, idx) {
            return '<button type="button" class="rfq-chip" data-stage="' + idx + '" aria-pressed="' + (idx === 0 ? "true" : "false") + '">' + st.label + '</button>';
          }).join("") +
        '</div>' +
        '<div class="rfq-urg" id="rfqUrgAlert" hidden><b>Live fault or power off?</b> Call <a href="tel:1300090797">1300 090 797</a> now (answered 24/7 — do not wait on email).</div>' +
      '</div>' +
      '<p class="rfq-q rfq-q4"><b>Step 4 — Contact details &amp; optional tender link</b></p>';

    // Insert wizard right after honeypot label inside #bookForm
    var hp = form.querySelector(".hp");
    if (hp && hp.nextSibling) {
      form.insertBefore(wiz, hp.nextSibling);
    } else {
      form.insertBefore(wiz, form.firstChild);
    }

    // Add optional Site/Suburb and Tender/Drawings Link (Drive/Aconex/Procore) cleanly before Project details
    var msgField = form.querySelector('textarea[name="message"]');
    var msgLabel = msgField ? msgField.closest("label") : null;
    if (msgLabel && !form.querySelector('input[name="tender_link"]')) {
      var siteLab = document.createElement("label");
      siteLab.innerHTML = 'Project site / suburb <small class="opt">(optional)</small><input name="site_location" id="fSiteLoc" placeholder="e.g. Murarrie, Wetherill Park, Fairfield" autocomplete="address-level2">';
      var linkLab = document.createElement("label");
      linkLab.innerHTML = 'Tender / drawings link <small class="opt">(Drive, Aconex, Procore — optional)</small><input name="tender_link" id="fTenderLink" type="url" placeholder="https://drive.google.com/... or Aconex/Procore URL">';
      msgLabel.parentNode.insertBefore(siteLab, msgLabel);
      msgLabel.parentNode.insertBefore(linkLab, msgLabel);
    }

    // Add honest static-hosting prototype disclosure right under the submit button
    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.textContent = "Prepare job ticket";
      var btnWrap = submitBtn.closest(".full") || submitBtn.parentNode;
      if (btnWrap && !form.querySelector(".rfq-proto")) {
        var note = document.createElement("p");
        note.className = "rfq-proto";
        note.innerHTML = '<strong>Prototype preview (static hosting):</strong> Preparing this ticket creates a reference on this device and opens your email app to <code>info@megaelectrics.com</code>. Nothing is submitted to a live server yet — for urgent faults call <a href="tel:1300090797">1300 090 797</a>.';
        btnWrap.appendChild(note);
      }
    }

    // Enhance .sum sidebar with live Job-Ticket fields + Save 24/7 vCard button
    var sumBox = sec.querySelector(".sum");
    var ticketMeta = null;
    if (sumBox && !sumBox.querySelector(".rfq-ticket-dl")) {
      ticketMeta = document.createElement("dl");
      ticketMeta.className = "rfq-ticket-dl";
      var h3 = sumBox.querySelector("h3");
      if (h3 && h3.nextSibling) {
        sumBox.insertBefore(ticketMeta, h3.nextSibling);
      }
      var sumVcf = document.createElement("a");
      sumVcf.className = "btn line sum-vcf";
      sumVcf.href = "MegaElectrics-24-7.vcf";
      sumVcf.setAttribute("download", "MegaElectrics-24-7.vcf");
      sumVcf.textContent = "Save 24/7 contact (.vcf)";
      var sumCall = sumBox.querySelector('a[href^="tel:"]');
      if (sumCall && sumCall.parentNode) {
        sumCall.insertAdjacentElement("afterend", sumVcf);
      } else {
        sumBox.appendChild(sumVcf);
      }
    }

    function syncUI() {
      var stObj = currentStage();
      if (fSvc) fSvc.value = state.discipline;
      if (fWhere) fWhere.value = state.branch;
      if (fWhen) fWhen.value = stObj.val;
      if (fStageLabel) fStageLabel.value = stObj.label;

      wiz.querySelectorAll("[data-disc]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.disc === state.discipline));
      });
      wiz.querySelectorAll("[data-branch]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.branch === state.branch));
      });
      wiz.querySelectorAll("[data-stage]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(!state.breakdownNow && Number(b.dataset.stage) === state.stageIdx));
      });

      var urg = document.getElementById("rfqUrgAlert");
      if (urg) {
        if (stObj.urgent) {
          urg.innerHTML = '<b>Live fault or power off?</b> Call <a href="tel:1300090797">1300 090 797</a> now (answered 24/7 — do not wait on email).';
          urg.hidden = false;
        } else if (stObj.shutdownHint) {
          urg.innerHTML = '<b>Planned shutdown or urgent fault?</b> For live power-off faults call <a href="tel:1300090797">1300 090 797</a> (24/7); planned shutdowns go to estimating below.';
          urg.hidden = false;
        } else {
          urg.hidden = true;
        }
      }

      var sumCallBtn = document.getElementById("sumCall");
      if (sumCallBtn) sumCallBtn.hidden = !stObj.urgent;

      if (sumText) {
        sumText.textContent = state.discipline + " · " + state.branch + " · " + stObj.note + ".";
      }
      if (ticketMeta) {
        var siteVal = (document.getElementById("fSiteLoc") || {}).value || "";
        var linkVal = (document.getElementById("fTenderLink") || {}).value || "";
        var stMatch = STATES.filter(function (x) { return x.val === state.branch; })[0];
        ticketMeta.innerHTML =
          "<div><dt>Discipline</dt><dd>" + esc(state.discipline) + "</dd></div>" +
          "<div><dt>Branch</dt><dd>" + esc(stMatch ? stMatch.label : state.branch) + "</dd></div>" +
          "<div><dt>Stage</dt><dd>" + esc(stObj.label) + "</dd></div>" +
          (siteVal.trim() ? "<div><dt>Site</dt><dd>" + esc(siteVal.trim()) + "</dd></div>" : "") +
          (linkVal.trim() ? "<div><dt>Drawings</dt><dd>Link attached</dd></div>" : "");
      }

      // Highlight Step 4 pill once any contact field is filled
      var step4 = wiz.querySelector(".rfq-steps span:nth-child(4)");
      if (step4) {
        var nm = (form.querySelector('[name="name"]') || {}).value || "";
        var ph = (form.querySelector('[name="phone"]') || {}).value || "";
        var em = (form.querySelector('[name="email"]') || {}).value || "";
        step4.classList.toggle("on", !!(nm.trim() || ph.trim() || em.trim()));
      }
    }

    function syncFromSelect(target) {
      if ((!target || target === fSvc) && fSvc && fSvc.value) {
        state.discipline = fSvc.value;
      }
      if ((!target || target === fWhere) && fWhere && fWhere.value) {
        state.branch = fWhere.value;
      }
      if ((!target || target === fWhen) && fWhen && fWhen.value) {
        if (fWhen.value === "now") {
          state.breakdownNow = true;
        } else {
          state.breakdownNow = false;
          var cur = STAGES[state.stageIdx] || STAGES[0];
          if (cur.val !== fWhen.value) {
            var idx = STAGES.findIndex(function (s) { return s.val === fWhen.value; });
            if (idx >= 0) state.stageIdx = idx;
          }
        }
      }
    }

    function esc(s) {
      return String(s || "").replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    wiz.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".rfq-chip");
      if (!b) return;
      if (b.dataset.disc) state.discipline = b.dataset.disc;
      if (b.dataset.branch) state.branch = b.dataset.branch;
      if (b.dataset.stage != null) {
        state.stageIdx = Number(b.dataset.stage);
        state.breakdownNow = false;
      }
      syncUI();
    });

    // M1: Sync underlying selects INTO state on BOTH 'input' and 'change' before syncUI() so choices never snap back
    if (fSvc) fSvc.addEventListener("change", function () { syncFromSelect(fSvc); syncUI(); });
    if (fWhere) fWhere.addEventListener("change", function () { syncFromSelect(fWhere); syncUI(); });
    if (fWhen) fWhen.addEventListener("change", function () { syncFromSelect(fWhen); syncUI(); });
    form.addEventListener("input", function (ev) {
      if (ev.target === fSvc || ev.target === fWhere || ev.target === fWhen) {
        syncFromSelect(ev.target);
      }
      syncUI();
    });

    // Sync from hero Quick Quote form
    var quick = document.getElementById("quick");
    if (quick) {
      quick.addEventListener("submit", function () {
        setTimeout(function () {
          syncFromSelect(null);
          syncUI();
        }, 50);
      });
    }

    // M2: Window CAPTURE-phase submit listener runs BEFORE enquiry-loop.js (document capture) and index.html (#bookForm bubble)
    // so Project site, Drawings/tender link, and exact Tender stage label appear in BOTH mailto: body AND localStorage.mega_enq!
    var lentMsg = null;
    window.addEventListener("submit", function (ev) {
      if (ev.target !== form) return;
      var faxEl = form.querySelector('[name="fax"]');
      if (faxEl && faxEl.value.trim()) return;
      if (!form.checkValidity()) return;

      syncFromSelect(null);
      syncUI();

      var siteEl = document.getElementById("fSiteLoc");
      var linkEl = document.getElementById("fTenderLink");
      var msgEl = form.querySelector('textarea[name="message"]');
      if (!msgEl) return;

      var extras = [];
      var stObj = currentStage();
      extras.push("Tender stage: " + stObj.label);
      if (siteEl && siteEl.value.trim()) extras.push("Project site: " + siteEl.value.trim());
      if (linkEl && linkEl.value.trim()) extras.push("Drawings / tender link: " + linkEl.value.trim());

      // Always add our own block, whatever the customer typed (their words may include "Tender stage:").
      // A second submit inside the 400ms window starts again from the customer's own text, so nothing doubles up.
      if (lentMsg && msgEl.value.indexOf(lentMsg.full) === 0) msgEl.value = lentMsg.orig;
      if (lentMsg) clearTimeout(lentMsg.timer);
      var orig = msgEl.value;
      var mine = lentMsg = { orig: orig, full: (orig.trim() || "(No extra notes)") + "\n\n" + extras.join("\n") };
      msgEl.value = mine.full;
      mine.timer = setTimeout(function () {
        if (msgEl.value.indexOf(mine.full) === 0) msgEl.value = orig;
        lentMsg = null;
      }, 400);
    }, true);

    // Bubble-phase submit listener: kill static-host "/" POST trap and show honest prototype preview notice
    form.addEventListener("submit", function (ev) {
      if (!form.checkValidity()) return;
      ev.preventDefault();
      var m = document.getElementById("formMsg");
      if (m) {
        m.className = "ok";
        m.textContent = "Job ticket prepared on this device. Nothing has been sent (prototype preview). To send it, press send in the email that opens, or copy the ticket below and email info@megaelectrics.com.";
      }
    }, false);

    syncUI();
  }

  function init() {
    enhanceHeroAndMbar();
    enhanceContactFunnel();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
