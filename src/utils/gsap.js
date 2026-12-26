// Registers GSAP plugins once and re-exports them for the whole app.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);
ScrollTrigger.clearScrollMemory('manual'); // a reload starts at the top, not where the visitor left off

// Fonts and images that arrive late change the page height after ScrollTrigger
// has measured it. Measure again, or animations start at the wrong scroll position.
let pageHeight = 0;
const remeasure = gsap.delayedCall(0.2, () => ScrollTrigger.refresh(true)).pause();
new ResizeObserver(() => {
  if (document.body.offsetHeight === pageHeight) return;
  pageHeight = document.body.offsetHeight;
  remeasure.restart(true);
}).observe(document.body);

export { gsap, ScrollTrigger, useGSAP };
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const prefersReducedMotion = () => !window.matchMedia(MOTION_OK).matches;
