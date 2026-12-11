// ============================================================================
// Cadence Clinical — Authenticated Podium Home (workspace.html)
// Displays live enabled modules (with fresh 1-click SSO) + grayed-out locked
// modules (with 1-click Request Access wired to Cadence Admin).
// ============================================================================
(function () {
  const CADENCE_ADMIN_URL = "https://cadenceclinical-admin.netlify.app";
  const LS_HUB_TOKEN = "cadence_suite_hub_token_v1";
  const LS_REQUESTED_MODS = "cadence_suite_requested_mods_v1";

  const MODULES = [
    {
      key: "protocol",
      step: "01 · Upstream Design",
      icon: "🔬",
      name: "Podium Protocol",
      tagline: "Precedent Pressure-Check, Synopsis & Comment Adjudication",
      desc: "Benchmark comparable trials, export an anytime Draft Protocol Synopsis for RFPs, adjudicate Word comments on a countdown to lock, and publish a clean Study Blueprint.",
      fallbackUrl: "https://podium-protocol.netlify.app",
      localUrl: "http://localhost:8095",
    },
    {
      key: "source",
      step: "02 · Central USDM Hub",
      icon: "🗄️",
      name: "Podium Source",
      tagline: "TransCelerate DDF / CDISC USDM Repository & IB Vault",
      desc: "Sponsor-visible controlled vault for finalized Protocols, Amendments, and Investigator's Brochures—digitized into CDISC USDM v3.0 to feed every downstream module.",
      fallbackUrl: "https://podium-source.netlify.app",
      localUrl: "http://localhost:8097",
    },
    {
      key: "compliance",
      step: "03 · Quality & Risk Backbone",
      icon: "⚖️",
      name: "Podium Compliance",
      tagline: "ICH E8(R1) CtQs, AI Compliance Advisor, RACT, QTLs & KRIs",
      desc: "Interview the study team on real-world operational risks, score a versioned TransCelerate RACT, set Study QTLs and Site KRIs, and output risk-proportionate directives.",
      fallbackUrl: "https://podium-compliance.netlify.app",
      localUrl: "http://localhost:8098",
    },
    {
      key: "manuals",
      step: "04 · Study Plans & Manuals",
      icon: "📘",
      name: "Podium Plans & Manuals",
      tagline: "19-Plan GCP Library, PhD AI Advisor & Part 11 Sign-Off",
      desc: "Customize 19+ study plans and manuals from Podium Source & Compliance, adjudicate reviewer comments, run ICH E6(R3) / 21 CFR QC, and execute SHA-256 electronic approvals.",
      fallbackUrl: "https://podium-plans.netlify.app",
      localUrl: "http://localhost:8099",
    },
    {
      key: "select",
      step: "05 · Site Feasibility & CRM",
      icon: "🎯",
      name: "Podium Select",
      tagline: "Site Miner™, PI Outreach CRM, Cadence e-Sign CDA & SQV Poll",
      desc: "Mine ClinicalTrials.gov & PubMed PIs, track interest email opens, execute Mutual CDAs via Cadence e-Sign, score 1–3 weighted questionnaires (Green/Yellow/Red), and poll CRA SQVs.",
      fallbackUrl: "https://podium-select.netlify.app",
      localUrl: "http://localhost:8100",
    },
    {
      key: "activate",
      step: "06 · Study Start-Up & SSU",
      icon: "🚀",
      name: "Podium Activate",
      tagline: "Site Activation Intelligence, Predictive Curves & Greenlight",
      desc: "Turn CRO/CTMS trackers and Podium Select qualified sites into predictive activation S-curves, country bottleneck alerts, and site-by-site greenlight checklists.",
      fallbackUrl: "https://sitepulse-ssu.netlify.app",
      localUrl: "https://sitepulse-ssu.netlify.app",
    },
    {
      key: "tmf",
      step: "07 · Inspection-Ready eTMF",
      icon: "🗂️",
      name: "Launch TMF",
      tagline: "ALCOA+ QC, Holding Pen, DOA/1572 Cross-Check & 21 CFR Part 11 Filing",
      desc: "Run automated ALCOA+ & custom study quality checks, quarantine exceptions in a Remediation Holding Pen, cross-check DOA ↔ 1572 ↔ CVs ↔ Medical Licenses with Claude Opus 5.5, and Part 11 file into a customizable 11-zone DIA TOC.",
      fallbackUrl: "https://launch-tmf.netlify.app",
      localUrl: "http://localhost:8102",
    },
  ];

  const isLocalHost = /^localhost$|^127\.0\.0\.1$/.test(window.location.hostname);
  let currentSession = null;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const host = document.getElementById("wsToastHost");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "ws-toast";
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  function getRequestedMods() {
    try {
      return JSON.parse(localStorage.getItem(LS_REQUESTED_MODS) || "[]") || [];
    } catch (_e) {
      return [];
    }
  }

  function markModRequested(modName) {
    const list = getRequestedMods();
    if (!list.includes(modName)) list.push(modName);
    try { localStorage.setItem(LS_REQUESTED_MODS, JSON.stringify(list)); } catch (_e) { /* ignore */ }
  }

  async function fetchLiveHubSession(hubToken) {
    if (hubToken === "demo_customer_select_activate") {
      return {
        isDemo: true,
        isAdmin: false,
        user: {
          firstName: "Sarah",
          lastName: "Chen",
          email: "s.chen@apexbiotherapeutics.com",
          jobTitle: "VP Clinical Operations",
          companyName: "Apex BioTherapeutics",
          suiteRole: "org_admin",
          modules: {
            protocol: false,
            source: false,
            compliance: false,
            manuals: false,
            select: true,
            activate: true,
            tmf: false,
          },
        },
        studies: [
          { code: "ONC-301", name: "AURORA-3", phase: "Phase III", siteCount: 65 },
          { code: "ONC-108", name: "NOVA-1", phase: "Phase I", siteCount: 12 },
        ],
        launchUrls: {},
      };
    }
    if (hubToken === "demo_super_admin") {
      return {
        isDemo: true,
        isAdmin: true,
        user: {
          firstName: "David",
          lastName: "Nader",
          email: "admin@cadenceclinical.com",
          jobTitle: "Founder & Managing Principal",
          companyName: "Cadence Clinical",
          suiteRole: "super_admin",
          modules: {
            protocol: true,
            source: true,
            compliance: true,
            manuals: true,
            select: true,
            activate: true,
            tmf: true,
          },
        },
        studies: [
          { code: "ONC-301", name: "AURORA-3", phase: "Phase III", siteCount: 65 },
          { code: "IMM-204", name: "CLARITY-UC", phase: "Phase IIb", siteCount: 55 },
        ],
        launchUrls: { admin: isLocalHost ? "http://localhost:8096" : CADENCE_ADMIN_URL },
      };
    }

    const resp = await fetch(`${CADENCE_ADMIN_URL}/api/auth/hub-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hubToken }),
    });
    if (!resp.ok) throw new Error("Session expired");
    return resp.json();
  }

  function renderSignInGate(errorMsg) {
    document.getElementById("wsNavUserActions").innerHTML = `
      <a href="index.html" class="cc-btn cc-btn-glass cc-btn-sm">← Back to Public Site</a>
    `;

    const root = document.getElementById("wsMainRoot");
    root.innerHTML = `
      <div class="ws-login-wrap">
        <div class="cc-section-kicker" style="margin-bottom:6px;">Cadence Clinical Suite</div>
        <h1 style="margin:0 0 8px;font-size:24px;font-weight:800;">Sign In to Podium Home</h1>
        <p style="margin:0 0 20px;font-size:14px;color:var(--text-muted);">
          Enter your single Cadence Clinical login to view your enabled Podium modules and switch seamlessly between them.
        </p>
        ${errorMsg ? `<div class="cc-login-error" style="display:block;margin-bottom:14px;">${esc(errorMsg)}</div>` : ""}
        <form id="wsLoginForm" class="cc-form">
          <div class="cc-field">
            <label for="wsEmail">Work Email</label>
            <input type="email" id="wsEmail" required autocomplete="username" placeholder="name@organization.com" />
          </div>
          <div class="cc-field">
            <label for="wsPassword">Password</label>
            <input type="password" id="wsPassword" required autocomplete="current-password" placeholder="••••••••" />
          </div>
          <button type="submit" id="wsLoginBtn" class="cc-btn cc-btn-primary" style="width:100%;padding:13px;margin-top:4px;">
            Open My Podium Home →
          </button>
        </form>
        ${
          isLocalHost
            ? `
          <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);">
            <div style="font-size:11.5px;font-weight:700;color:var(--mint);margin-bottom:8px;">LOCAL PREVIEW SIMULATOR:</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="cc-btn cc-btn-glass cc-btn-sm" id="btnDemoCustomer">
                👤 Preview Customer (Only Select + Activate Enabled)
              </button>
              <button type="button" class="cc-btn cc-btn-glass cc-btn-sm" id="btnDemoAdmin">
                🛡️ Preview Super-Admin (All 6 Modules + Admin)
              </button>
            </div>
          </div>
        `
            : ""
        }
      </div>
    `;

    root.querySelector("#wsLoginForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("wsEmail").value.trim();
      const password = document.getElementById("wsPassword").value;
      const btn = document.getElementById("wsLoginBtn");
      btn.disabled = true;
      btn.textContent = "Signing in...";

      try {
        const resp = await fetch(`${CADENCE_ADMIN_URL}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.hubToken) {
          throw new Error(data.error || "Invalid email or password.");
        }
        localStorage.setItem(LS_HUB_TOKEN, data.hubToken);
        await boot();
      } catch (err) {
        renderSignInGate(err.message || "Sign-in failed.");
      }
    });

    root.querySelector("#btnDemoCustomer")?.addEventListener("click", async () => {
      localStorage.setItem(LS_HUB_TOKEN, "demo_customer_select_activate");
      await boot();
    });
    root.querySelector("#btnDemoAdmin")?.addEventListener("click", async () => {
      localStorage.setItem(LS_HUB_TOKEN, "demo_super_admin");
      await boot();
    });
  }

  function renderLaunchpad(session) {
    currentSession = session;
    const u = session.user || {};
    const mods = u.modules || {};
    const isAdmin = Boolean(session.isAdmin || u.suiteRole === "super_admin");
    const studies = session.studies || [];
    const requestedMods = getRequestedMods();

    const enabledCount = MODULES.filter((m) => isAdmin || Boolean(mods[m.key])).length;

    document.getElementById("wsNavUserActions").innerHTML = `
      <span style="font-size:13px;color:var(--text-secondary);font-weight:600;">
        ${esc(u.firstName)} ${esc(u.lastName)} &middot; <span style="color:var(--mint);">${esc(u.companyName || "Cadence Suite")}</span>
      </span>
      ${
        isLocalHost
          ? `<button type="button" id="wsSwitchRoleBtn" class="cc-btn cc-btn-glass cc-btn-sm" title="Toggle Customer vs Super-Admin view">${isAdmin ? "Preview Customer View" : "Preview Super-Admin"}</button>`
          : ""
      }
      <button type="button" id="wsSignOutBtn" class="cc-btn cc-btn-glass cc-btn-sm">Sign Out</button>
    `;

    document.getElementById("wsSwitchRoleBtn")?.addEventListener("click", async () => {
      localStorage.setItem(LS_HUB_TOKEN, isAdmin ? "demo_customer_select_activate" : "demo_super_admin");
      await boot();
    });

    document.getElementById("wsSignOutBtn")?.addEventListener("click", () => {
      localStorage.removeItem(LS_HUB_TOKEN);
      currentSession = null;
      renderSignInGate("");
    });

    const root = document.getElementById("wsMainRoot");
    root.innerHTML = `
      <!-- Personalized Welcome Header -->
      <section class="ws-hero-card">
        <div>
          <div class="ws-org-kicker">${esc(u.companyName || "Authorized Workspace")} &middot; Podium Home</div>
          <h1 class="ws-welcome-title">Welcome back, ${esc(u.firstName)}.</h1>
          <div style="font-size:14px;color:var(--text-secondary);margin-top:4px;">
            <strong>${enabledCount} of ${MODULES.length}</strong> Podium modules active on your account. Click any active module below to launch via Single Sign-On, or request access to grayed-out modules anytime.
          </div>
          ${
            studies.length > 0
              ? `<div class="ws-studies-row">
                  <span style="font-size:12px;color:var(--text-muted);font-weight:700;">ASSIGNED STUDIES:</span>
                  ${studies.map((s) => `<span class="ws-study-pill">🧬 ${esc(s.code)}${s.name ? " · " + esc(s.name) : ""} (${esc(s.phase)})</span>`).join("")}
                 </div>`
              : ""
          }
        </div>
      </section>

      <!-- Super-Admin Control Bar (Visible ONLY to Super-Admin) -->
      ${
        isAdmin
          ? `
        <section class="ws-admin-banner">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:var(--mint);text-transform:uppercase;">Executive Super-Admin</div>
            <div style="font-size:16px;font-weight:800;margin-top:2px;">🛡️ Cadence Admin — Business Control Center &amp; Entitlements</div>
            <div style="font-size:13px;color:var(--text-secondary);">Manage customer companies, per-user module checkboxes, study assignments, MSA/SOW contracts, and inbound upgrade requests.</div>
          </div>
          <button type="button" class="cc-btn cc-btn-mint" data-launch-mod="admin">
            Open Cadence Admin Console →
          </button>
        </section>
      `
          : ""
      }

      <div class="ws-section-head">
        <h2 style="margin:0;font-size:18px;font-weight:800;">End-to-End Clinical Development &amp; Operations Suite</h2>
        <span style="font-size:12.5px;color:var(--text-muted);">Click the upper-left Cadence logo inside any module to return here</span>
      </div>

      <section class="ws-grid">
        ${MODULES.map((m) => {
          const isEnabled = isAdmin || Boolean(mods[m.key]);
          const alreadyRequested = requestedMods.includes(m.name);
          return `
            <article class="ws-mod-card ${isEnabled ? "enabled" : "locked"}">
              <div class="ws-mod-body">
                <div class="ws-mod-top">
                  <span class="ws-step-tag">${esc(m.step)}</span>
                  ${
                    isEnabled
                      ? `<span class="ws-status-live">● Enabled</span>`
                      : alreadyRequested
                      ? `<span class="ws-status-locked" style="color:var(--mint);border-color:rgba(127,231,208,0.35);">✓ Access Requested</span>`
                      : `<span class="ws-status-locked">🔒 Not Enabled</span>`
                  }
                </div>
                <h3 class="ws-mod-title"><span>${m.icon}</span><span>${esc(m.name)}</span></h3>
                <p class="ws-mod-tagline">${esc(m.tagline)}</p>
                <p class="ws-mod-desc">${esc(m.desc)}</p>
              </div>

              <div>
                ${
                  isEnabled
                    ? `<button type="button" class="cc-btn cc-btn-mint" style="width:100%;justify-content:space-between;padding:12px 18px;" data-launch-mod="${esc(m.key)}">
                        <span>Launch ${esc(m.name)}</span>
                        <span>→</span>
                       </button>`
                    : alreadyRequested
                    ? `<button type="button" class="cc-btn cc-btn-glass" style="width:100%;opacity:0.8;" disabled>
                        ✓ Request Sent to Cadence Team
                       </button>`
                    : `<button type="button" class="cc-btn cc-btn-glass" style="width:100%;justify-content:space-between;padding:12px 18px;" data-request-mod="${esc(m.name)}">
                        <span>🔓 Request Access to ${esc(m.name)}</span>
                        <span>→</span>
                       </button>`
                }
              </div>
            </article>
          `;
        }).join("")}
      </section>
    `;

    // Bind Fresh SSO Launchers
    root.querySelectorAll("[data-launch-mod]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.getAttribute("data-launch-mod");
        const origHtml = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = "Opening module via SSO...";

        try {
          const hubTok = localStorage.getItem(LS_HUB_TOKEN) || "";
          if (session.isDemo) {
            if (key === "admin") {
              window.location.href = isLocalHost ? "http://localhost:8096" : CADENCE_ADMIN_URL;
              return;
            }
            const m = MODULES.find((x) => x.key === key);
            window.location.href = isLocalHost ? m.localUrl : m.fallbackUrl;
            return;
          }

          // Mint a brand-new 5-minute SSO token right on click so it never expires!
          const refreshed = await fetchLiveHubSession(hubTok);
          const targetUrl = refreshed.launchUrls && refreshed.launchUrls[key];
          if (!targetUrl) throw new Error("Module entitlement was updated — refresh page.");
          window.location.href = targetUrl;
        } catch (err) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
          showToast(err.message || "Unable to launch module.");
        }
      });
    });

    // Bind 1-Click Request Access for Grayed-Out Modules
    root.querySelectorAll("[data-request-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modName = btn.getAttribute("data-request-mod");
        openUpgradeModal(modName, u);
      });
    });
  }

  function openUpgradeModal(modName, user) {
    const backdrop = document.getElementById("upgradeModalBackdrop");
    document.getElementById("upgradeModalTitle").textContent = `Request Access: ${modName}`;
    document.getElementById("upgradeModalSub").textContent = `Your request goes directly to Cadence Clinical Administration to enable ${modName} on your account.`;
    document.getElementById("upgModuleName").value = modName;
    document.getElementById("upgName").value = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    document.getElementById("upgEmail").value = user.email || "";
    document.getElementById("upgOrg").value = user.companyName || "";
    document.getElementById("upgNotes").value = "";
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeUpgradeModal() {
    const backdrop = document.getElementById("upgradeModalBackdrop");
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  document.getElementById("upgradeCloseBtn")?.addEventListener("click", closeUpgradeModal);
  document.getElementById("upgradeModalBackdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "upgradeModalBackdrop") closeUpgradeModal();
  });

  document.getElementById("upgradeForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const modName = document.getElementById("upgModuleName").value;
    const btn = document.getElementById("upgSubmitBtn");
    btn.disabled = true;
    btn.textContent = "Submitting request...";

    try {
      await fetch(`${CADENCE_ADMIN_URL}/api/public/access-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: document.getElementById("upgName").value.trim(),
          email: document.getElementById("upgEmail").value.trim(),
          organization: document.getElementById("upgOrg").value.trim(),
          roleTitle: (currentSession?.user?.jobTitle || "Existing Suite User") + " (Module Add-On)",
          requestedProduct: modName,
          requestType: "Module Upgrade Request (from Podium Home)",
          message: document.getElementById("upgNotes").value.trim() || `Existing customer requesting ${modName} activation.`,
        }),
      }).catch(() => {});

      markModRequested(modName);
      closeUpgradeModal();
      showToast(`✓ Access request for ${modName} sent to Cadence Admin!`);
      if (currentSession) renderLaunchpad(currentSession);
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Module Access Request →";
    }
  });

  async function boot() {
    const params = new URLSearchParams(window.location.search);
    const urlHub = params.get("hub");
    if (urlHub) {
      localStorage.setItem(LS_HUB_TOKEN, urlHub);
      params.delete("hub");
      window.history.replaceState({}, "", window.location.pathname + (params.toString() ? "?" + params.toString() : ""));
    }

    const storedToken = localStorage.getItem(LS_HUB_TOKEN) || (isLocalHost ? "demo_customer_select_activate" : "");
    if (!storedToken) {
      renderSignInGate("");
      return;
    }

    try {
      const session = await fetchLiveHubSession(storedToken);
      renderLaunchpad(session);
    } catch (_err) {
      localStorage.removeItem(LS_HUB_TOKEN);
      renderSignInGate("Your session expired — please sign in again.");
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
