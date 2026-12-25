import { useCallback, useEffect, useRef } from 'react';
import { SUPPORT_CARDS } from '../data/content.js';
import { gsap, prefersReducedMotion } from '../utils/gsap.js';
import { useReveal } from '../hooks/useReveal.js';
import gradient from '../assets/support-gradient.webp';
import './Support.scss';

// Two copies of the cards give an even count, so high and low slots alternate
// cleanly when the loop wraps around.
const CARDS = [...SUPPORT_CARDS, ...SUPPORT_CARDS];
const AUTOPLAY_SECONDS = 3.5;

/**
 * Endless staggered carousel. A single number, `position`, drives everything:
 * card i sits in slot (i - position), and its height follows a cosine wave so
 * it glides between the raised and lowered rows as it moves.
 */
function useStaggeredCarousel(track) {
  const state = useRef({ position: 0, target: 0 });

  const layout = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const cards = el.children;
    const compact = window.innerWidth <= 768;
    const cardWidth = cards[0].offsetWidth;
    const pitch = cardWidth + (compact ? 16 : cardWidth * (30 / 460));
    const drop = compact ? 0 : el.offsetHeight - cards[0].offsetHeight;
    // Desktop: slot 1 is centred (10px right in the design). Compact: slot 0 is.
    const start = compact
      ? (el.offsetWidth - cardWidth) / 2
      : (el.offsetWidth - cardWidth) / 2 - pitch + cardWidth * (10 / 460);
    for (let i = 0; i < cards.length; i += 1) {
      const slot = gsap.utils.wrap(-3, CARDS.length - 3, i - state.current.position);
      const y = (drop * (1 - Math.cos(Math.PI * slot))) / 2;
      cards[i].style.transform = `translate3d(${start + slot * pitch}px, ${y}px, 0)`;
    }
  }, [track]);

  const goTo = useCallback((target, duration = 0.9) => {
    const s = state.current;
    s.target = target;
    gsap.to(s, {
      position: target,
      duration: prefersReducedMotion() ? 0 : duration,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: layout,
    });
  }, [layout]);

  useEffect(() => {
    const el = track.current;
    const s = state.current;
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(el);

    // Autoplay, held while the visitor is hovering, focusing or dragging.
    const busy = { hover: false, focus: false, drag: false };
    let visible = false;
    const inView = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    inView.observe(el);
    const timer = prefersReducedMotion()
      ? null
      : setInterval(() => {
          if (visible && !document.hidden && !busy.hover && !busy.focus && !busy.drag) goTo(s.target + 1);
        }, AUTOPLAY_SECONDS * 1000);

    let from = null;
    const onDown = (e) => {
      if (e.button !== 0) return;
      gsap.killTweensOf(s);
      from = { x: e.clientX, position: s.position, id: e.pointerId };
    };
    const onMove = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x;
      if (!busy.drag && Math.abs(dx) > 6) {
        busy.drag = true;
        el.setPointerCapture(e.pointerId);
      }
      if (busy.drag) {
        s.position = from.position - dx / el.children[0].offsetWidth;
        layout();
      }
    };
    const onUp = () => {
      if (!from) return;
      const moved = s.position - from.position;
      // A short flick is enough to change card.
      const step = Math.abs(moved) > 0.12 ? Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved))) : 0;
      goTo(Math.round(from.position) + step, 0.5);
      from = null;
      // Cleared next tick, so the click that ends a drag can still be ignored.
      setTimeout(() => { busy.drag = false; }, 0);
    };
    const onClick = (e) => {
      if (busy.drag) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onEnter = (e) => { busy.hover = e.pointerType === 'mouse'; };
    const onLeave = () => { busy.hover = false; };
    const onFocus = () => { busy.focus = el.matches(':focus-within') && document.activeElement.matches(':focus-visible'); };
    const onBlur = () => { busy.focus = false; };

    const events = {
      pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp,
      pointerenter: onEnter, pointerleave: onLeave, focusin: onFocus, focusout: onBlur,
    };
    Object.entries(events).forEach(([name, fn]) => el.addEventListener(name, fn));
    el.addEventListener('click', onClick, true);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      inView.disconnect();
      gsap.killTweensOf(s);
      Object.entries(events).forEach(([name, fn]) => el.removeEventListener(name, fn));
      el.removeEventListener('click', onClick, true);
    };
  }, [goTo, layout, track]);

  return useCallback((step) => goTo(state.current.target + step), [goTo]);
}

export default function Support() {
  const root = useRef(null);
  const track = useRef(null);
  useReveal(root);
  const move = useStaggeredCarousel(track);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  };

  return (
    <section className="support" id="support" ref={root}>
      <img className="support__gradient" src={gradient} alt="" loading="lazy" />
      <div className="support__title">
        <p data-reveal>24/7 support</p>
        <h2 data-reveal="0.1">Industry <em>Standard</em></h2>
      </div>
      <div
        className="support__track"
        ref={track}
        role="group"
        aria-roledescription="carousel"
        aria-label="Support highlights. Use the left and right arrow keys to browse."
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {CARDS.map(({ title, text }, i) => (
          <article key={i} className="support-card" aria-hidden={i >= SUPPORT_CARDS.length}>
            <h3>{title}</h3>
            <p>{text} <a href="#contact" tabIndex={-1} draggable={false}>Know more</a></p>
          </article>
        ))}
      </div>
    </section>
  );
}
