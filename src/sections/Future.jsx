import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../utils/gsap.js';
import { useReveal } from '../hooks/useReveal.js';
import Button from '../components/Button.jsx';
import discLeft from '../assets/disc-left.webp';
import discRight from '../assets/disc-right.webp';
import './Future.scss';

export default function Future() {
  const root = useRef(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const float = { duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 };
        gsap.to('.future__disc--left img', { y: 5, rotation: -2, ...float });
        gsap.to('.future__disc--right img', { y: -16, rotation: 8, ...float, duration: 4 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="future" ref={root}>
      <h2 data-reveal>
        <span className="future__disc future__disc--right" aria-hidden="true"><img src={discRight} alt="" /></span>
        <span className="future__disc future__disc--left" aria-hidden="true"><img src={discLeft} alt="" /></span>
        <span className="future__line">The future of your</span>{' '}
        <span className="future__line">industry <em>starts here</em></span>
      </h2>
      <div className="future__cta" data-reveal="0.15">
        <Button href="#contact">Book a Demo</Button>
        <Button href="#developers" variant="outline">Build AI</Button>
      </div>
    </section>
  );
}
