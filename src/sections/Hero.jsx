import { lazy, Suspense, useRef } from 'react';
import { gsap, useGSAP, MOTION_OK, prefersReducedMotion } from '../utils/gsap.js';
import Button from '../components/Button.jsx';
import ringLeft from '../assets/ring-left.webp';
import ringRight from '../assets/ring-right.webp';
import './Hero.scss';

// Three.js is the largest dependency, so it loads after the first paint.
const ParticleField = lazy(() => import('../components/ParticleField.jsx'));

export default function Hero({ ready }) {
  const root = useRef(null);

  // Entrance, played once the preloader lifts.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (!ready) {
        gsap.set('[data-hero]', { autoAlpha: 0 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.hero__ring--left', { xPercent: -30, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.8 }, 0.2)
        .fromTo('.hero__ring--right', { xPercent: 30, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.8 }, 0.2)
        .fromTo('[data-hero]', { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.14 }, 0.45);
    },
    { scope: root, dependencies: [ready] },
  );

  // The rings drift apart as the hero scrolls away.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const scrollTrigger = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
        gsap.to('.hero__ring--left img', { xPercent: -12, yPercent: 12, scrollTrigger });
        gsap.to('.hero__ring--right img', { xPercent: 12, yPercent: 12, scrollTrigger });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__ring hero__ring--right"><img src={ringRight} alt="" /></div>
      <div className="hero__ring hero__ring--left"><img src={ringLeft} alt="" /></div>
      <div className="hero__shade" />
      {!prefersReducedMotion() && (
        <Suspense fallback={null}>
          <ParticleField className="hero__particles" />
        </Suspense>
      )}
      <div className="hero__content">
        <h1 data-hero>
          AI-powered <em>Banking &amp; Payment Solutions</em> built for Modern Businesses
        </h1>
        <p data-hero>
          UzOfin brings intelligent automation, real-time payments, and seamless financial operations
          together so you can scale without friction.
        </p>
        <div className="hero__cta" data-hero>
          <Button href="#developers">Start building</Button>
          <Button href="#developers" variant="outline">Read Docs</Button>
        </div>
      </div>
    </section>
  );
}
