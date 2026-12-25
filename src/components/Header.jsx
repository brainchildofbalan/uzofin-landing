import { useEffect, useRef, useState } from 'react';
import { NAV } from '../data/content.js';
import Button from './Button.jsx';
import Logo from './Logo.jsx';
import './Header.scss';

const Chevron = () => (
  <svg className="nav__chevron" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5.5 8.5 12 15l6.5-6.5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openItem, setOpenItem] = useState(null); // label of the open dropdown
  const root = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setOpenItem(null);
  };

  // Escape or a click outside closes whatever is open.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeAll();
    const onPointer = (e) => !root.current.contains(e.target) && closeAll();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return (
    <header
      ref={root}
      className={`header ${scrolled || menuOpen ? 'header--solid' : ''} ${menuOpen ? 'header--open' : ''}`}
    >
      <div className="header__inner">
        <a href="#top" aria-label="UzOFin home" onClick={closeAll}>
          <Logo id="header" className="header__logo" />
        </a>

        <nav className="nav" id="main-nav" aria-label="Main">
          <ul className="nav__list">
            {NAV.map(({ label, href, children }, i) => (
              <li
                key={label}
                className={`nav__item ${openItem === label ? 'is-open' : ''}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && children && setOpenItem(label)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && children && setOpenItem(null)}
              >
                {children ? (
                  <button
                    type="button"
                    className="nav__link"
                    aria-expanded={openItem === label}
                    onClick={(e) => {
                      // A mouse already opened it on hover; keep it open.
                      const byMouse = e.nativeEvent.pointerType === 'mouse';
                      setOpenItem((cur) => (cur === label && !byMouse ? null : label));
                    }}
                  >
                    {label}
                    <Chevron />
                  </button>
                ) : (
                  <a className={`nav__link ${i === 0 ? 'is-active' : ''}`} href={href} onClick={closeAll}>
                    {label}
                  </a>
                )}
                {children && (
                  <ul className="nav__menu">
                    {children.map((child) => (
                      <li key={child.label}>
                        <a href={child.href} onClick={closeAll}>{child.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <Button href="#developers" className="nav__cta" onClick={closeAll}>Start building</Button>
        </nav>

        <Button href="#developers" className="header__cta">Start building</Button>

        <button
          type="button"
          className="header__burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
