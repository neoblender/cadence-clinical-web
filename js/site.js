// ============================================================================
// Cadence Clinical — Sign In Handoff, Request Access Modal & Navigation
// ============================================================================

(function () {
  // Single source of truth for live Cadence Clinical Suite app URLs.
  const CADENCE_ADMIN_URL = 'https://cadenceclinical-admin.netlify.app';
  const PODIUM_SOURCE_URL = 'https://podium-source.netlify.app';
  const PODIUM_COMPLIANCE_URL = 'https://podium-compliance.netlify.app';
  const PODIUM_PLANS_URL = 'https://podium-plans.netlify.app';
  const PODIUM_SELECT_URL = 'https://podium-select.netlify.app';
  const PODIUM_ACTIVATE_URL = 'https://sitepulse-ssu.netlify.app';
  const LAUNCH_TMF_URL = 'https://launch-tmf.netlify.app';
  const PODIUM_PROTOCOL_URL = 'https://podium-protocol.netlify.app';
  const LS_HUB_TOKEN = 'cadence_suite_hub_token_v1';

  // If user already has an active Hub session, surface "Podium Home →" in top nav!
  try {
    if (localStorage.getItem(LS_HUB_TOKEN)) {
      document.querySelectorAll('.cc-nav-actions [data-open-signin]').forEach((btn) => {
        btn.textContent = '⊞ Podium Home →';
        btn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          window.location.href = 'workspace.html';
        }, true);
      });
    }
  } catch (_e) { /* ignore */ }

  // Mobile nav drawer toggle
  const menuBtn = document.getElementById('ccMobileMenuBtn');
  const navLinks = document.getElementById('ccNavLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Sticky nav elevation on scroll
  const nav = document.querySelector('.cc-nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 18);
    }, { passive: true });
  }

  // Smooth scroll reveal for cards & sections
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // ---------------- Unified Sign In & Request Access Modal ----------------

  const modalBackdrop = document.getElementById('authModalBackdrop');
  const signInPanel = document.getElementById('signInPanel');
  const accessPanel = document.getElementById('requestAccessPanel');
  const signInForm = document.getElementById('signInForm');
  const signInEmailInput = document.getElementById('signInEmailInput');
  const signInPwInput = document.getElementById('signInPasswordInput');
  const signInErrorBox = document.getElementById('signInErrorBox');
  const signInErrorText = document.getElementById('signInErrorText');

  const accessForm = document.getElementById('accessRequestForm');
  const accessSuccess = document.getElementById('accessSuccessState');
  const accessEmailInput = document.getElementById('accessEmailInput');
  const accessNameInput = document.getElementById('accessNameInput');
  const accessProductField = document.getElementById('accessProductField');

  function openSignInModal(targetApp) {
    if (!modalBackdrop) return;
    if (navLinks) navLinks.classList.remove('open');
    if (targetApp === 'home' || targetApp === 'source' || targetApp === 'compliance' || targetApp === 'manuals' || targetApp === 'select' || targetApp === 'protocol' || targetApp === 'activate' || targetApp === 'tmf' || targetApp === 'admin') {
      const r = signInForm?.querySelector(`input[name="signin_app"][value="${targetApp}"]`);
      if (r) r.checked = true;
    } else {
      const rHome = signInForm?.querySelector('input[name="signin_app"][value="home"]');
      if (rHome) rHome.checked = true;
    }
    if (signInPanel) signInPanel.style.display = 'block';
    if (accessPanel) accessPanel.style.display = 'none';
    if (signInErrorBox) signInErrorBox.style.display = 'none';
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      signInEmailInput?.focus();
    }, 80);
  }

  function openAccessModal(productName, prefillEmail) {
    if (!modalBackdrop) return;
    if (navLinks) navLinks.classList.remove('open');
    if (accessProductField && productName) {
      accessProductField.value = productName;
    }
    if (prefillEmail && accessEmailInput && !accessEmailInput.value) {
      accessEmailInput.value = prefillEmail;
    }
    if (signInPanel) signInPanel.style.display = 'none';
    if (accessPanel) accessPanel.style.display = 'block';
    if (accessForm) accessForm.style.display = 'flex';
    if (accessSuccess) accessSuccess.style.display = 'none';
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (accessEmailInput && !accessEmailInput.value) {
        accessEmailInput.focus();
      } else {
        accessNameInput?.focus();
      }
    }, 80);
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-signin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSignInModal(btn.dataset.openSignin || '');
    });
  });

  document.querySelectorAll('[data-open-access]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openAccessModal(btn.dataset.openAccess || 'Podium Activate', '');
    });
  });

  document.querySelectorAll('[data-switch-to-access]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const typedEmail = signInEmailInput ? signInEmailInput.value.trim() : '';
      openAccessModal('Podium Activate', typedEmail);
    });
  });

  document.querySelectorAll('[data-switch-to-signin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (accessEmailInput && signInEmailInput && accessEmailInput.value.trim() && !signInEmailInput.value) {
        signInEmailInput.value = accessEmailInput.value.trim();
      }
      openSignInModal();
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Handle Direct Sign In -> Single-Use Handoff Redirect into Podium Activate
  if (signInForm) {
    signInForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (signInEmailInput?.value || '').trim();
      const password = signInPwInput?.value || '';
      if (!email || !password) return;

      const submitBtn = signInForm.querySelector('button[type="submit"]');
      const origLabel = submitBtn ? submitBtn.textContent : 'Sign In →';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifying credentials...';
      }
      if (signInErrorBox) signInErrorBox.style.display = 'none';

      const selectedApp = signInForm.querySelector('input[name="signin_app"]:checked')?.value || 'home';
      const targetBaseUrl = selectedApp === 'source'
        ? PODIUM_SOURCE_URL
        : (selectedApp === 'compliance'
          ? PODIUM_COMPLIANCE_URL
          : (selectedApp === 'manuals'
            ? PODIUM_PLANS_URL
            : (selectedApp === 'select'
              ? PODIUM_SELECT_URL
              : (selectedApp === 'tmf'
                ? LAUNCH_TMF_URL
                : (selectedApp === 'protocol' ? PODIUM_PROTOCOL_URL : (selectedApp === 'admin' ? CADENCE_ADMIN_URL : PODIUM_ACTIVATE_URL))))));
      const targetName = selectedApp === 'source'
        ? 'Podium Source'
        : (selectedApp === 'compliance'
          ? 'Podium Compliance'
          : (selectedApp === 'manuals'
            ? 'Podium Plans & Manuals'
            : (selectedApp === 'select'
              ? 'Podium Select'
              : (selectedApp === 'tmf'
                ? 'Launch TMF'
                : (selectedApp === 'protocol' ? 'Podium Protocol' : (selectedApp === 'admin' ? 'Cadence Admin' : 'Podium Activate'))))));

      try {
        // 1. Try Unified Cadence Admin Single Sign-On Hub first!
        let ssoResolved = false;
        try {
          const ssoResp = await fetch(`${CADENCE_ADMIN_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          });
          if (ssoResp.ok) {
            const ssoData = await ssoResp.json();
            ssoResolved = true;
            if (ssoData.hubToken) {
              try { localStorage.setItem(LS_HUB_TOKEN, ssoData.hubToken); } catch (_e) { /* ignore */ }
            }
            if (selectedApp === 'home') {
              if (submitBtn) submitBtn.textContent = 'Opening Podium Home...';
              window.location.href = 'workspace.html';
              return;
            }
            if (selectedApp === 'admin') {
              if (!ssoData.isAdmin) throw new Error('Super-Admin privileges are required to access Cadence Admin.');
              if (submitBtn) submitBtn.textContent = 'Opening Cadence Admin...';
              window.location.href = (ssoData.launchUrls && ssoData.launchUrls.admin) || CADENCE_ADMIN_URL;
              return;
            }
            const launchLink = ssoData.launchUrls && ssoData.launchUrls[selectedApp];
            if (!launchLink) {
              throw new Error(`${targetName} is not enabled on your account yet. Request module access below.`);
            }
            if (submitBtn) submitBtn.textContent = `Launching ${targetName}...`;
            window.location.href = launchLink;
            return;
          } else if (selectedApp === 'admin') {
            const errJson = await ssoResp.json().catch(() => ({}));
            throw new Error(errJson.error || 'Invalid Super-Admin email or password.');
          }
        } catch (ssoErr) {
          if (selectedApp === 'admin' || selectedApp === 'home' || ssoResolved) throw ssoErr;
          // If Cadence Admin is not yet deployed or user only exists in standalone app DB, fall back cleanly below!
        }

        // 2. Fallback direct app handoff
        const resp = await fetch(`${targetBaseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, issueHandoff: true })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.handoffToken) {
          throw new Error(data.error || `We could not find an active ${targetName} account with those credentials.`);
        }

        if (submitBtn) submitBtn.textContent = `Launching ${targetName}...`;
        window.location.href = `${targetBaseUrl}/?handoff=${encodeURIComponent(data.handoffToken)}`;
      } catch (err) {
        if (signInErrorText) {
          signInErrorText.textContent = err.message || 'Invalid email or password.';
        }
        if (signInErrorBox) signInErrorBox.style.display = 'block';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
      }
    });
  }

  // Handle Netlify Forms AJAX submission for Request Access
  if (accessForm) {
    accessForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = accessForm.querySelector('button[type="submit"]');
      const origText = submitBtn ? submitBtn.textContent : 'Submit Access Request →';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      try {
        const formData = new FormData(accessForm);
        const reqType = String(formData.get('request_type') || 'Platform Credentials');
        const payload = {
          email: String(formData.get('email') || '').trim(),
          name: String(formData.get('name') || '').trim(),
          organization: String(formData.get('organization') || '').trim(),
          role: String(formData.get('role') || '').trim(),
          product: String(formData.get('product') || 'Podium Activate'),
          request_type: reqType,
          message: String(formData.get('message') || '').trim()
        };

        // Route live into Cadence Admin (Access Requests Queue or User Questions Inbox)
        try {
          if (reqType === 'General Question') {
            await fetch(`${CADENCE_ADMIN_URL}/api/public/message`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: payload.email,
                name: payload.name,
                organization: payload.organization,
                sourceApp: 'CadenceClinical.com',
                subject: `Website Question (${payload.organization || payload.name})`,
                body: payload.message || 'Requested follow-up from CadenceClinical.com'
              })
            });
          } else {
            await fetch(`${CADENCE_ADMIN_URL}/api/public/access-request`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
          }
        } catch (intakeErr) { /* backup via Netlify Forms below */ }

        if (window.location.protocol !== 'file:') {
          if (!formData.get('form-name')) {
            formData.set('form-name', accessForm.getAttribute('name') || 'access-request');
          }
          await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString()
          });
        }
        accessForm.reset();
        accessForm.style.display = 'none';
        if (accessSuccess) accessSuccess.style.display = 'block';
      } catch (err) {
        accessForm.style.display = 'none';
        if (accessSuccess) accessSuccess.style.display = 'block';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  }

  // Deep-link hash support (#sign-in or #request-access)
  if (window.location.hash === '#sign-in') {
    openSignInModal();
  } else if (window.location.hash === '#request-access' || window.location.hash === '#request-demo') {
    openAccessModal('Podium Activate', '');
  }
})();
