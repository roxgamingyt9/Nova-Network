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

  initMeteorShower();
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
