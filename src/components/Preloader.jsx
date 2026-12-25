import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsap.js';
import Logo from './Logo.jsx';
import './Preloader.scss';

const MAX_WAIT = 3500; // never hold the page back longer than this

/** Counts up while fonts and images load, then lifts away like a curtain. */
export default function Preloader({ onDone }) {
  const root = useRef(null);
  const bar = useRef(null);
  const count = useRef(null);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(prefersReducedMotion);

  useEffect(() => {
    if (gone) {
      onDone();
      return undefined;
    }
    document.body.classList.add('is-locked');
    const loaded = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });
    const timer = setTimeout(() => setReady(true), MAX_WAIT);
    Promise.all([loaded, document.fonts?.ready]).then(() => setReady(true));
    return () => {
      clearTimeout(timer);
      document.body.classList.remove('is-locked');
    };
  }, [gone, onDone]);

  useGSAP(
    () => {
      if (gone) return;
      const progress = { v: ready ? Number(count.current.textContent) : 0 };
      const paint = () => {
        count.current.textContent = Math.round(progress.v);
        bar.current.style.transform = `scaleX(${progress.v / 100})`;
      };
      if (!ready) {
        gsap.to(progress, { v: 80, duration: 1.6, ease: 'power2.out', onUpdate: paint });
        return;
      }
      gsap
        .timeline()
        .to(progress, { v: 100, duration: 0.6, ease: 'power2.inOut', onUpdate: paint })
        .add(onDone)
        .to(root.current, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' })
        .add(() => setGone(true));
    },
    { dependencies: [ready], revertOnUpdate: false },
  );

  if (gone) return null;
  return (
    <div className="preloader" ref={root} role="status" aria-label="Loading">
      <Logo id="preloader" className="preloader__logo" />
      <div className="preloader__track"><span ref={bar} /></div>
      <p aria-hidden="true"><span ref={count}>0</span>%</p>
    </div>
  );
}
