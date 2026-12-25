import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../utils/gsap.js';

const format = (n, decimals) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Number that counts up from zero the first time it scrolls into view. */
export default function Counter({ value, decimals = 0, suffix = '' }) {
  const el = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const state = { n: 0 };
      gsap.to(state, {
        n: value,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el.current, start: 'top 90%', once: true },
        onUpdate: () => { el.current.textContent = format(state.n, decimals) + suffix; },
      });
    });
    return () => mm.revert();
  });

  return <span ref={el}>{format(value, decimals) + suffix}</span>;
}
