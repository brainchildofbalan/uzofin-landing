import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from '../utils/gsap.js';
import './Counter.scss';

const DURATION = 2.2;
const SETTLE_SPREAD = 0.35; // last digit lands this much after the first
const MIN_STEPS = 6; // shorter rolls get one extra full turn

const format = (n, decimals) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const isDigit = (char) => char >= '0' && char <= '9';

const span = (className, text = '') => {
  const node = document.createElement('span');
  node.className = className;
  node.textContent = text;
  return node;
};

/** Digits a dial passes on its way from 0 to `target`, turning up (1) or down (-1). */
function dial(target, direction) {
  let steps = direction > 0 ? target : (10 - target) % 10;
  if (steps < MIN_STEPS) steps += 10;
  return Array.from({ length: steps + 1 }, (_, i) => (((i * direction) % 10) + 10) % 10);
}

/**
 * Lays rolling dials exactly over the static number and returns their timeline.
 *
 * `background-clip: text` ignores transformed children, so a gradient on the
 * parent would vanish from moving digits. Each glyph therefore paints its own
 * slice of that gradient, offset to where it sits in the finished number.
 */
function buildDials(root, label) {
  const host = root.parentElement;
  const hostBox = host.getBoundingClientRect();
  const rootBox = root.getBoundingClientRect();
  const { backgroundImage, font } = getComputedStyle(host);

  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = font;
  const digitWidths = Array.from({ length: 10 }, (_, d) => ctx.measureText(d).width);
  const widest = Math.max(...digitWidths);

  const glyph = (char, x) => {
    const node = span('counter__glyph', char);
    if (backgroundImage !== 'none') {
      node.classList.add('has-gradient');
      node.style.backgroundImage = backgroundImage;
      node.style.backgroundSize = `${hostBox.width}px ${hostBox.height}px`;
      // Clamped: a wide digit passing the first slot pokes out left of the gradient.
      node.style.backgroundPosition = `${Math.min(0, hostBox.left - x)}px 0`;
    }
    return node;
  };

  const chars = [...label.textContent];
  const digitCount = chars.filter(isDigit).length;
  const layer = span('counter__dials');
  layer.setAttribute('aria-hidden', 'true');
  const tl = gsap.timeline({ paused: true });
  const range = document.createRange();
  let digitIndex = 0;
  let spare = 0; // extra room the dials before this one need while turning

  // Hold that room while wide digits pass, and close up as the last one arrives.
  const closeUp = (slot, x) => {
    if (!x) return;
    const start = DURATION * 0.45;
    tl.from(slot, { x, duration: DURATION - start, ease: 'power2.inOut' }, start);
  };

  chars.forEach((char, i) => {
    range.setStart(label.firstChild, i);
    range.setEnd(label.firstChild, i + 1);
    const { left, width } = range.getBoundingClientRect();
    const slot = span('counter__slot');
    slot.style.left = `${left - rootBox.left}px`;
    layer.append(slot);

    if (!isDigit(char)) {
      slot.append(glyph(char, left));
      closeUp(slot, spare);
      return;
    }

    const direction = digitIndex % 2 ? -1 : 1;
    const duration = DURATION + (digitCount > 1 ? (digitIndex / (digitCount - 1)) * SETTLE_SPREAD : 0);
    const digits = dial(Number(char), direction);
    const last = digits.length - 1;

    const reel = span('counter__reel');
    const cells = digits.map((digit, step) => {
      // Centre passing digits on the slot; the final one sits exactly on the text.
      const inset = step === last ? 0 : (width - digitWidths[digit]) / 2;
      const cell = glyph(digit, left + inset);
      cell.style.marginLeft = `${inset}px`;
      return cell;
    });
    // Rolling down means the final digit waits at the top of the reel.
    reel.append(...(direction > 0 ? cells : cells.reverse()));
    slot.classList.add('is-dial');
    slot.append(reel);

    const travel = (-100 * last) / digits.length;
    tl.fromTo(
      reel,
      { yPercent: direction > 0 ? 0 : travel },
      { yPercent: direction > 0 ? travel : 0, duration, ease: 'power2.inOut' },
      0,
    );

    // A narrow "1" has no room for a passing "8": spread out, then close up.
    const extra = Math.max(0, widest - width);
    closeUp(slot, spare + extra / 2);
    spare += extra;
    digitIndex += 1;
  });

  return { layer, tl };
}

/**
 * Number that rolls into place like a combination lock the first time it
 * scrolls into view, neighbouring digits turning in opposite directions.
 * The dials only exist during the roll; before and after it is plain text.
 */
export default function Counter({ value, decimals = 0, suffix = '' }) {
  const root = useRef(null);
  const label = useRef(null);
  const text = format(value, decimals) + suffix;

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const rootEl = root.current;
      let dials;

      const finish = () => {
        dials?.tl.kill();
        dials?.layer.remove();
        dials = null;
        rootEl.classList.remove('is-waiting', 'is-rolling');
      };

      rootEl.classList.add('is-waiting');
      ScrollTrigger.create({
        trigger: rootEl,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          rootEl.classList.replace('is-waiting', 'is-rolling');
          dials = buildDials(rootEl, label.current);
          rootEl.append(dials.layer);
          dials.tl.eventCallback('onComplete', finish).play();
        },
      });
      return finish;
    });
    return () => mm.revert();
  }, { dependencies: [text], revertOnUpdate: true });

  return (
    <span className="counter" ref={root}>
      <span className="counter__label" ref={label}>{text}</span>
    </span>
  );
}
