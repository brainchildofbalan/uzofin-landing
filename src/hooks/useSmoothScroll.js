import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../utils/gsap.js';

// In-page links: ease in and out over a fixed time, however far the jump.
const ANCHORS = { duration: 1.4, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) };

const MAX_STEP = 50; // ms

/**
 * Lenis smooth scrolling for wheel and in-page links, from the moment `enabled`
 * turns true (the preloader has let go of the page). Touch keeps its native
 * scrolling, and "reduce motion" switches Lenis off altogether.
 */
export function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return undefined;
    const lenis = new Lenis({
      lerp: 0.1,
      anchors: ANCHORS,
      allowNestedScroll: true, // the open mobile menu scrolls by itself
    });
    // Driven by GSAP's ticker, so ScrollTrigger always sees the position Lenis just
    // set. After a dropped frame the page glides on instead of leaping to catch up.
    let clock = 0;
    const tick = (_, delta) => {
      clock += Math.min(delta, MAX_STEP);
      lenis.raf(clock);
    };
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [enabled]);
}
