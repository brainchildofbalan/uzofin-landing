import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../utils/gsap.js';
import { useReveal } from '../hooks/useReveal.js';
import Button from '../components/Button.jsx';
import apiLines from '../assets/api-lines.webp';
import './Developers.scss';

// The five wires in the artwork, traced so light pulses can travel along them.
const WIRES = [
  { y: 117, color: '#4aa3ff' },
  { y: 212, color: '#7cc6ff' },
  { y: 308, color: '#b9a6ff' },
  { y: 404, color: '#ffd9a8' },
  { y: 500, color: '#ffb3c4' },
];
const leftPath = (y) => `M0 ${y}H175C420 ${y} 430 306 620 306`;
const rightPath = (y) => `M1115 306C1305 306 1315 ${y} 1560 ${y}H1734`;

export default function Developers() {
  const root = useRef(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          repeat: -1,
          scrollTrigger: { trigger: root.current, toggleActions: 'play pause resume pause' },
        });
        // pathLength is 100, so a dash offset of -100 is one full trip.
        tl.fromTo('.wire--in', { strokeDashoffset: 10 }, { strokeDashoffset: -100, duration: 2.2, ease: 'power1.in', stagger: 0.35 }, 0)
          .fromTo('.wire--out', { strokeDashoffset: 10 }, { strokeDashoffset: -100, duration: 2.2, ease: 'power1.out', stagger: 0.35 }, 2);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="developers" id="developers" ref={root}>
      <div className="developers__art" aria-hidden="true">
        <img src={apiLines} alt="" loading="lazy" />
        <svg viewBox="0 0 1734 616">
          {WIRES.map(({ y, color }) => (
            <path key={`in-${y}`} className="wire wire--in" pathLength="100" stroke={color} d={leftPath(y)} />
          ))}
          {WIRES.map(({ y, color }) => (
            <path key={`out-${y}`} className="wire wire--out" pathLength="100" stroke={color} d={rightPath(y)} />
          ))}
        </svg>
      </div>
      <div className="developers__content">
        <h2 data-reveal>Build Faster with Our <em>Powerful API’s</em></h2>
        <p data-reveal="0.1">
          Plug into secure, developer-friendly financial API’s and launch in days, not months
        </p>
        <div data-reveal="0.2"><Button href="#support">Start building</Button></div>
      </div>
    </section>
  );
}
