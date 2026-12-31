import { playClickSfx, playWarpSfx } from './lib/sfx';

// Visual-only scroll reveal & futuristic card spotlight effects.
// Keeps all business logic untouched and respects prefers-reduced-motion.

export function initScrollReveal() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const selector = '.glass-card';

  const revealImmediately = (el) => {
    el.classList.add('is-visible');
  };

  if (prefersReduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll(selector).forEach(revealImmediately);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  const bindSpotlight = (el) => {
    if (el.dataset.spotlightBound) return;
    el.dataset.spotlightBound = '1';
    el.addEventListener(
      'pointermove',
      (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );
  };

  const registerElement = (el) => {
    if (!(el instanceof HTMLElement)) return;
    bindSpotlight(el);
    if (el.dataset.revealBound) return;
    el.dataset.revealBound = '1';
    el.classList.add('nova-reveal');

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      requestAnimationFrame(() => el.classList.add('is-visible'));
    } else {
      observer.observe(el);
    }
  };

  const scan = (root = document) => {
    root.querySelectorAll(selector).forEach(registerElement);
  };

  scan();

  const mutationObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node instanceof HTMLElement) {
          if (node.matches(selector)) registerElement(node);
          scan(node);
        }
      }
    }
  });

  mutationObserver.observe(document.body, { childList: true, subtree: true });

  initSpaceCanvas();
  initMeteorShower();
}

export function initSpaceCanvas() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('nova-space-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'nova-space-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let warpSpeed = 1;

  const STARS = Array.from({ length: 160 }, () => ({
    x: (Math.random() - 0.5) * 2,
    y: (Math.random() - 0.5) * 2,
    z: Math.random() * 1.8 + 0.2,
    color: Math.random() > 0.72 ? '#f0abfc' : Math.random() > 0.42 ? '#c4b5fd' : '#ffffff'
  }));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawFrame = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;

    ctx.fillStyle = warpSpeed > 2 ? 'rgba(4, 2, 10, 0.36)' : 'rgba(4, 2, 10, 0.88)';
    ctx.fillRect(0, 0, w, h);

    // Subtle cosmic nebula clouds
    const neb1 = ctx.createRadialGradient(w * 0.18, h * 0.2, 10, w * 0.18, h * 0.2, Math.max(w, h) * 0.45);
    neb1.addColorStop(0, 'rgba(139, 92, 246, 0.2)');
    neb1.addColorStop(1, 'transparent');
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, w, h);

    const neb2 = ctx.createRadialGradient(w * 0.82, h * 0.78, 10, w * 0.82, h * 0.78, Math.max(w, h) * 0.42);
    neb2.addColorStop(0, 'rgba(217, 70, 239, 0.16)');
    neb2.addColorStop(1, 'transparent');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, w, h);

    for (const s of STARS) {
      if (!prefersReduced) {
        s.z -= 0.0032 * warpSpeed;
        if (s.z <= 0.05) {
          s.x = (Math.random() - 0.5) * 2;
          s.y = (Math.random() - 0.5) * 2;
          s.z = 1.9;
        }
      }

      const sx = cx + (s.x / s.z) * (w * 0.48);
      const sy = cy + (s.y / s.z) * (h * 0.48);
      const r = Math.max(0.6, (1.85 - s.z) * 1.45);

      if (warpSpeed > 2 && !prefersReduced) {
        const px = cx + (s.x / (s.z + 0.12)) * (w * 0.48);
        const py = cy + (s.y / (s.z + 0.12)) * (h * 0.48);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = r * 0.9;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      } else {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!prefersReduced) {
      warpSpeed += (1 - warpSpeed) * 0.05;
      requestAnimationFrame(drawFrame);
    }
  };

  if (!prefersReduced) {
    document.addEventListener(
      'click',
      (e) => {
        const target = e.target instanceof Element ? e.target.closest('a, button, [role="button"]') : null;
        if (target) {
          warpSpeed = 14;
          if (!target.closest('#nova-sfx-toggle')) {
            if (target.matches('a, .nova-gradient-btn')) {
              playWarpSfx();
            } else {
              playClickSfx();
            }
          }
        }
      },
      { passive: true }
    );
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  drawFrame();
}

export function initMeteorShower() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__novaMeteorBound) return;
  window.__novaMeteorBound = true;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const getLayer = () => {
    let layer = document.getElementById('nova-meteor-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'nova-meteor-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    return layer;
  };

  let showerTimer = null;
  let stopTimer = null;
  let settleObserver = null;

  const stopShower = () => {
    if (showerTimer) {
      clearInterval(showerTimer);
      showerTimer = null;
    }
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
    if (settleObserver) {
      settleObserver.disconnect();
      settleObserver = null;
    }
  };

  const spawnMeteor = (layer) => {
    if (layer.childElementCount >= 26) return;

    const meteor = document.createElement('span');
    meteor.className = 'nova-meteor';

    const startX = Math.random() * 110 - 15; // -15vw to 95vw
    const startY = Math.random() * 30 - 15; // -15vh to 15vh
    const length = 120 + Math.random() * 130; // 120px - 250px
    const duration = 1050 + Math.random() * 600; // 1.05s - 1.65s fall
    const travel = 620 + Math.random() * 440;

    meteor.style.left = `${startX}vw`;
    meteor.style.top = `${startY}vh`;
    meteor.style.width = `${length}px`;
    meteor.style.animationDuration = `${duration}ms`;
    meteor.style.setProperty('--meteor-travel', `${travel}px`);

    const cleanup = () => meteor.remove();
    meteor.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, duration + 200);

    layer.appendChild(meteor);
  };

  const startShower = (clickedUrl) => {
    stopShower();
    const layer = getLayer();
    const startedAt = performance.now();

    // Initial pair of falling meteors immediately on click
    spawnMeteor(layer);
    setTimeout(() => spawnMeteor(layer), 110);

    // Keep spawning falling meteors for up to 5 seconds, or until the clicked page opens
    showerTimer = setInterval(() => {
      const elapsed = performance.now() - startedAt;
      if (elapsed >= 5000) {
        stopShower();
        return;
      }

      const routeChanged = window.location.href !== clickedUrl;
      const isLoading = Boolean(document.querySelector('main .animate-spin, main [aria-busy="true"]'));
      if (routeChanged && !isLoading && elapsed >= 1200) {
        stopShower();
        return;
      }

      spawnMeteor(layer);
    }, 220);

    // Hard cap at 5 seconds
    stopTimer = setTimeout(stopShower, 5000);
  };

  let lastClick = 0;

  document.addEventListener(
    'click',
    (e) => {
      const target = e.target instanceof Element ? e.target.closest('a, button, [role="button"]') : null;
      if (!target) return;

      const now = performance.now();
      if (now - lastClick < 220) return;
      lastClick = now;

      startShower(window.location.href);
    },
    { passive: true }
  );
}
