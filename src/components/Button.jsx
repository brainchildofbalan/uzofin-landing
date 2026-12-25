import './Button.scss';

/**
 * Pill call-to-action. The design hides a strip of three arrows inside the
 * button; on hover the strip slides, so one arrow replaces another.
 */
export default function Button({ children, href, variant = 'primary', className = '', ...rest }) {
  return (
    <a className={`btn btn--${variant} ${className}`} href={href} {...rest}>
      <span>{children}</span>
      <span className="btn__arrows" aria-hidden="true">
        <span className="btn__strip">
          {[0, 1, 2].map((i) => (
            <svg key={i} viewBox="0 0 14 20">
              <path d="M2 10h10M8.2 6.2 12 10l-3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          ))}
        </span>
      </span>
    </a>
  );
}
