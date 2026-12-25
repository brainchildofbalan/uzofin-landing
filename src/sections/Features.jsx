import { useRef } from 'react';
import { FEATURE_ROWS } from '../data/content.js';
import { useReveal } from '../hooks/useReveal.js';
import './Features.scss';

const Arrow = () => (
  <svg viewBox="0 0 31 31" aria-hidden="true">
    <path d="M9.300 22 21.5 9.7M10.300 9.3H22V21" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/** Endless row: the list is rendered twice and slides by exactly one copy. */
function FeatureRow({ items, offset, reverse }) {
  return (
    <div className={`feature-row ${reverse ? 'feature-row--reverse' : ''}`} style={{ '--offset': offset }}>
      <div className="feature-row__track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {items.map(([title, text], i) => (
              <li key={i}>
                <p>
                  {title}
                  <span>{text}</span>
                </p>
                <Arrow />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Features() {
  const root = useRef(null);
  useReveal(root);
  return (
    <section className="features" id="why" ref={root}>
      <h2 data-reveal>Why <em>UzOFin?</em></h2>
      <p className="features__intro" data-reveal="0.1">
        Discover endless creativity with PromptVerse. Generate diverse content effortlessly using prompts.
        Stay updated with real-time trends, automate tasks, and extract insights from any document or URL.
        All within a sleek, futuristic design. Create more, effortlessly.
      </p>
      <div className="features__rows">
        {FEATURE_ROWS.map((row, i) => <FeatureRow key={i} {...row} />)}
      </div>
    </section>
  );
}
