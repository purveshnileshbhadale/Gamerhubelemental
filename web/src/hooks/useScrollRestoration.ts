'use client';
import { useEffect } from 'react';

const STORAGE_PREFIX = 'scrollpos:';

/**
 * Remembers each route's scroll position in sessionStorage and restores it
 * when the route is revisited — including after a full page reload, which
 * component state alone can't survive.
 */
export function useScrollRestoration(pathname: string | null) {
  useEffect(() => {
    if (typeof window === 'undefined' || !pathname) return;
    const key = STORAGE_PREFIX + pathname;

    const saved = sessionStorage.getItem(key);
    if (saved) {
      const y = parseInt(saved, 10);
      if (!Number.isNaN(y)) {
        // Instant jump, overriding the site-wide smooth-scroll default —
        // restoring position should never animate.
        requestAnimationFrame(() => window.scrollTo({ top: y, left: 0, behavior: 'auto' }));
      }
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        sessionStorage.setItem(key, String(window.scrollY));
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);
}
