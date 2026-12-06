import { useEffect } from 'react';

// One shared observer: an element marked data-reveal settles in once, the
// first time it scrolls into view. Without scripting the .js class is absent
// and the element is visible by default.
let observer = null;
function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;
  observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        observer.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  return observer;
}

export function useReveal(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getObserver();
    if (!io) { el.classList.add('is-in'); return; }
    io.observe(el);
    return () => io.unobserve(el);
  }, [ref]);
}
