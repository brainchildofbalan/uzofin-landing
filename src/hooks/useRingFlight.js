import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../utils/gsap.js';

export const FLIGHT_TIME = 2.6; // seconds
const PART_AT = 0.35; // the ring stays whole until the logo has faded
const DIM = 0.35; // opacity while loading; full strength is reached on landing
const SPIN = 30; // degrees per second while loading
const FLIGHT_SPIN = 54; // at the height of the flight
const IDLE_SPIN = 4; // and in the hero, where the rings never quite stop
const ALIGN = [0, 12]; // turns the second artwork so its folds cover the first's exactly

// Speed and acceleration both start and end at zero, so nothing jolts. The peak
// comes early and low, which leaves a long, soft landing.
const glide = (t) => {
  const p = 1 - (1 - t) ** 1.5;
  return p ** 3 * (p * (6 * p - 15) + 10);
};
const lag = (t) => glide(t ** 1.25); // the rise trails the sideways move: a curved path
const breathe = (t) => glide(t ** 1.15) - 8 * t ** 2 * (1 - t) ** 6; // draws in, then opens

// How far a ring has to move and shrink to sit in the preloader's slot.
function slotPose(ring) {
  const slot = document.querySelector('[data-ring-slot]')?.getBoundingClientRect();
  if (!slot) return {};
  const parent = ring.offsetParent.getBoundingClientRect();
  return {
    x: slot.left + slot.width / 2 - (parent.left + ring.offsetLeft + ring.offsetWidth / 2),
    y: slot.top + slot.height / 2 - (parent.top + ring.offsetTop + ring.offsetHeight / 2),
    scale: slot.width / ring.offsetWidth,
  };
}

/**
 * The hero rings double as the loading animation. Stacked and turning together
 * around the logo they read as a single ring; once `ready` is true it opens into
 * two, which fly to their places in the hero and keep turning there, slowly.
 * Expects the two `.hero__ring` elements, each holding an image and its light.
 */
export function useRingFlight(scope, ready) {
  const undock = useRef(null);
  const spin = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined;
      // Left ring first, whatever the order in the markup.
      const rings = gsap.utils.toArray(['.hero__ring--left', '.hero__ring--right'], scope.current);
      const art = rings.map((ring) => ring.querySelector('img'));
      const light = rings.flatMap((ring) => [...ring.querySelectorAll('span')]); // glow and shade

      if (!ready) {
        const dock = () => rings.forEach((ring) => gsap.set(ring, slotPose(ring)));
        dock();
        gsap.set(light, { opacity: 0 });
        gsap.set(rings, { autoAlpha: 0 });
        spin.current = gsap.fromTo(
          art,
          { rotation: (i) => ALIGN[i] },
          { rotation: (i) => ALIGN[i] + 360, duration: 360 / SPIN, ease: 'none', repeat: -1 },
        );
        Promise.all(art.map((img) => img.decode().catch(() => {})))
          .then(() => undock.current && gsap.to(rings, { autoAlpha: DIM, duration: 0.7 }));
        window.addEventListener('resize', dock);
        undock.current = () => window.removeEventListener('resize', dock);
        return undock.current;
      }

      undock.current?.();
      undock.current = null; // art that decodes this late fades in with the flight
      gsap
        .timeline()
        .to(rings, { scale: 1, duration: FLIGHT_TIME, ease: breathe, force3D: true }, 0)
        .to(rings, { x: 0, duration: FLIGHT_TIME - PART_AT, ease: glide, force3D: true }, PART_AT)
        .to(rings, { y: 0, duration: FLIGHT_TIME - PART_AT, ease: lag, force3D: true }, PART_AT)
        .to(rings, { autoAlpha: 1, duration: FLIGHT_TIME, ease: 'sine.inOut', overwrite: 'auto' }, 0)
        .to(spin.current, { timeScale: FLIGHT_SPIN / SPIN, duration: 1, ease: 'sine.inOut' }, 0)
        .to(spin.current, { timeScale: IDLE_SPIN / SPIN, duration: 2.2, ease: 'sine.inOut' }, 1)
        .to(light, { opacity: 1, duration: 1.6, ease: 'sine.inOut' }, 1.3);

      // No need to keep turning once the hero has scrolled out of view.
      ScrollTrigger.create({
        trigger: scope.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: ({ isActive }) => spin.current.paused(!isActive),
      });
      return undefined;
    },
    { scope, dependencies: [ready] },
  );
}
