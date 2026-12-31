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
}
