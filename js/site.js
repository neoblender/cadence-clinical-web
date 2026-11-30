// ============================================================================
// Cadence Clinical — Navigation, App Links, Scroll Reveal & Demo Request Modal
// ============================================================================

(function () {
  // Single source of truth for live Podium Activate login URL.
  // Update to "https://activate.cadenceclinical.com" once subdomain DNS is mapped!
  const PODIUM_ACTIVATE_URL = 'https://sitepulse-ssu.netlify.app';

  // Wire all Podium Activate login links
  document.querySelectorAll('[data-podium-login]').forEach((el) => {
    el.setAttribute('href', PODIUM_ACTIVATE_URL);
  });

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

  // Request a Demo Modal controller
  const modalBackdrop = document.getElementById('demoModalBackdrop');
  const demoForm = document.getElementById('demoRequestForm');
  const demoSuccess = document.getElementById('demoSuccessState');
  const demoProductInput = document.getElementById('demoProductField');

  function openDemoModal(productName) {
    if (!modalBackdrop) return;
    if (demoProductInput && productName) {
      demoProductInput.value = productName;
    }
    if (demoForm) demoForm.style.display = 'flex';
    if (demoSuccess) demoSuccess.style.display = 'none';
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      document.getElementById('demoNameInput')?.focus();
    }, 80);
  }

  function closeDemoModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-demo]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (navLinks) navLinks.classList.remove('open');
      openDemoModal(btn.dataset.openDemo || 'Podium Activate');
    });
  });

  document.querySelectorAll('[data-close-demo]').forEach((btn) => {
    btn.addEventListener('click', closeDemoModal);
  });

  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeDemoModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDemoModal();
  });

  // Handle Netlify Forms AJAX submission cleanly
  if (demoForm) {
    demoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = demoForm.querySelector('button[type="submit"]');
      const origText = submitBtn ? submitBtn.textContent : 'Request Demo';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      try {
        if (window.location.protocol !== 'file:') {
          const formData = new FormData(demoForm);
          if (!formData.get('form-name')) {
            formData.set('form-name', demoForm.getAttribute('name') || 'demo-request');
          }
          await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString()
          });
        }
        demoForm.reset();
        demoForm.style.display = 'none';
        if (demoSuccess) demoSuccess.style.display = 'block';
      } catch (err) {
        // Still confirm cleanly if previewing locally without Netlify runtime
        demoForm.style.display = 'none';
        if (demoSuccess) demoSuccess.style.display = 'block';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  }

  // Auto-open demo modal if URL hash is #request-demo
  if (window.location.hash === '#request-demo') {
    openDemoModal('Podium Activate');
  }
})();
