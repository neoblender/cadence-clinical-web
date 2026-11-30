// ============================================================================
// Cadence Clinical — Interactive Harmonic Particle Field (Antigravity-inspired)
// Oriented micro-capsule particles flowing in rhythmic cadence waves with
// smooth cursor/touch vortex & spring physics, 60fps Retina rendering.
// ============================================================================

(function () {
  const canvas = document.getElementById('cadenceParticles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Exact Cadence Clinical logo spectrum (Sky -> Cobalt -> Mint -> Clinical Teal)
  const PALETTE = [
    { r: 91, g: 184, b: 245 },  // #5BB8F5 Sky Blue
    { r: 79, g: 125, b: 249 },  // #4F7DF9 Cobalt
    { r: 127, g: 231, b: 208 }, // #7FE7D0 Luminous Mint
    { r: 79, g: 214, b: 184 },  // #4FD6B8 Soft Teal
    { r: 31, g: 169, b: 140 }   // #1FA98C Clinical Teal
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let animId = null;
  let isVisible = true;
  let time = 0;

  const pointer = {
    x: -9999,
    y: -9999,
    tx: -9999,
    ty: -9999,
    vx: 0,
    vy: 0,
    active: false
  };

  function pickColor(normAngle, normRadius) {
    const t = ((normAngle * 0.65 + normRadius * 0.35) % 1 + 1) % 1;
    const scaled = t * (PALETTE.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const c1 = PALETTE[idx];
    const c2 = PALETTE[Math.min(PALETTE.length - 1, idx + 1)];
    return {
      r: Math.round(c1.r + (c2.r - c1.r) * frac),
      g: Math.round(c1.g + (c2.g - c1.g) * frac),
      b: Math.round(c1.b + (c2.b - c1.b) * frac)
    };
  }

  function buildParticles() {
    const area = width * height;
    const isCompact = width < 768;
    const count = Math.max(190, Math.min(isCompact ? 280 : 480, Math.round(area / 3100)));
    const cx = width * 0.5;
    const cy = height * 0.48;
    const maxR = Math.hypot(width, height) * 0.56;
    const minR = Math.min(width, height) * (isCompact ? 0.10 : 0.13);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    particles = [];
    for (let i = 0; i < count; i++) {
      // Golden-angle phyllotaxis distribution with subtle organic jitter
      const u = (i + 0.5) / count;
      const baseRadius = minR + Math.pow(u, 0.68) * (maxR - minR);
      const baseAngle = i * goldenAngle;

      const hx = cx + Math.cos(baseAngle) * baseRadius * 1.12;
      const hy = cy + Math.sin(baseAngle) * baseRadius * 0.86;

      const normAngle = ((baseAngle % (Math.PI * 2)) + Math.PI * 2) / (Math.PI * 2);
      const normRadius = (baseRadius - minR) / Math.max(1, maxR - minR);
      const col = pickColor(normAngle, normRadius);

      particles.push({
        hx,
        hy,
        x: hx + (Math.random() - 0.5) * 18,
        y: hy + (Math.random() - 0.5) * 18,
        vx: 0,
        vy: 0,
        baseAngle,
        baseRadius,
        normRadius,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.45,
        len: (isCompact ? 4.5 : 5.5) + (1 - normRadius * 0.45) * 6.5,
        thick: (isCompact ? 1.7 : 2.0) + (1 - normRadius) * 1.1,
        alpha: 0.24 + (1 - normRadius * 0.55) * 0.56,
        angle: baseAngle + Math.PI * 0.5,
        colorStr: `${col.r}, ${col.g}, ${col.b}`
      });
    }
  }

  function resize() {
    const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    width = Math.max(300, Math.floor(rect.width));
    height = Math.max(420, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildParticles();
    if (reducedMotion) renderFrame(0);
  }

  function renderFrame(dt) {
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.48;

    // Smooth pointer tracking
    if (pointer.active) {
      const prevX = pointer.x;
      const prevY = pointer.y;
      if (pointer.x < -5000) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      } else {
        pointer.x += (pointer.tx - pointer.x) * 0.16;
        pointer.y += (pointer.ty - pointer.y) * 0.16;
      }
      pointer.vx = pointer.x - prevX;
      pointer.vy = pointer.y - prevY;
    } else {
      pointer.vx *= 0.9;
      pointer.vy *= 0.9;
    }

    const interactRadius = Math.min(width, height) * 0.28;
    const interactSq = interactRadius * interactRadius;

    ctx.lineCap = 'round';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Harmonic breathing & gentle orbital drift around center
      const orbitDrift = time * 0.09 * (0.45 + (1 - p.normRadius) * 0.65);
      const waveR = Math.sin(time * 0.9 * p.speed + p.phase + p.baseAngle * 2) * 14;
      const curAngle = p.baseAngle + orbitDrift;
      const targetX = cx + Math.cos(curAngle) * (p.baseRadius + waveR) * 1.12;
      const targetY = cy + Math.sin(curAngle) * (p.baseRadius + waveR) * 0.86;

      // Spring pull toward rhythmic home orbit
      let ax = (targetX - p.x) * 0.032;
      let ay = (targetY - p.y) * 0.032;

      // Antigravity-style cursor field: gentle radial lift + tangential swirl
      let boostAlpha = 0;
      let stretch = 1;
      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < interactSq && dSq > 0.01) {
          const dist = Math.sqrt(dSq);
          const falloff = Math.pow(1 - dist / interactRadius, 1.8);
          const nx = dx / dist;
          const ny = dy / dist;
          // Repel gently outward + swirl tangentially + carry slight pointer momentum
          ax += (nx * 2.1 - ny * 1.15) * falloff + pointer.vx * 0.045 * falloff;
          ay += (ny * 2.1 + nx * 1.15) * falloff + pointer.vy * 0.045 * falloff;
          boostAlpha = falloff * 0.32;
          stretch = 1 + falloff * 0.85;
        }
      }

      if (!reducedMotion && dt > 0) {
        p.vx = (p.vx + ax) * 0.86;
        p.vy = (p.vy + ay) * 0.86;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        p.x = targetX;
        p.y = targetY;
      }

      // Orient capsule smoothly along local tangent + velocity vector
      const tangentAngle = curAngle + Math.PI * 0.5;
      const speedSq = p.vx * p.vx + p.vy * p.vy;
      const desiredAngle = speedSq > 0.18 ? Math.atan2(p.vy, p.vx) : tangentAngle;
      let dAng = desiredAngle - p.angle;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      p.angle += dAng * 0.14;

      const halfLen = p.len * 0.5 * stretch;
      const cosA = Math.cos(p.angle) * halfLen;
      const sinA = Math.sin(p.angle) * halfLen;
      const alpha = Math.min(0.95, p.alpha + boostAlpha);

      ctx.strokeStyle = `rgba(${p.colorStr}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = p.thick;
      ctx.beginPath();
      ctx.moveTo(p.x - cosA, p.y - sinA);
      ctx.lineTo(p.x + cosA, p.y + sinA);
      ctx.stroke();
    }
  }

  let lastTs = 0;
  function loop(ts) {
    if (!isVisible || document.hidden) {
      animId = null;
      return;
    }
    const dt = lastTs ? Math.min(32, ts - lastTs) : 16;
    lastTs = ts;
    time += dt * 0.001;
    renderFrame(dt);
    animId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (reducedMotion || animId !== null) return;
    lastTs = 0;
    animId = requestAnimationFrame(loop);
  }

  // Pointer & touch listeners on hero container
  const host = canvas.parentElement || window;
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientY >= rect.top - 80 && e.clientY <= rect.bottom + 80) {
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      pointer.active = true;
    } else {
      pointer.active = false;
    }
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    pointer.active = false;
  });

  host.addEventListener('touchmove', (e) => {
    if (!e.touches || !e.touches[0]) return;
    const rect = canvas.getBoundingClientRect();
    pointer.tx = e.touches[0].clientX - rect.left;
    pointer.ty = e.touches[0].clientY - rect.top;
    pointer.active = true;
  }, { passive: true });

  host.addEventListener('touchend', () => {
    pointer.active = false;
  }, { passive: true });

  // Pause cleanly when scrolled past hero or tab hidden
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
      });
    }, { threshold: 0.02 });
    io.observe(canvas);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isVisible) startLoop();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 90);
  });

  resize();
  startLoop();
})();
