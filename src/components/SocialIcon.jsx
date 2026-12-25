// 16px glyphs centred in the 36px gradient ring used in the footer.
const GLYPHS = {
  LinkedIn: <path fillRule="evenodd" d="M1.2 0h13.6C15.5 0 16 .5 16 1.2v13.6c0 .7-.5 1.2-1.2 1.2H1.2C.5 16 0 15.5 0 14.8V1.2C0 .5.5 0 1.2 0Zm1.2 6v7.6h2.4V6H2.4Zm1.2-3.8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8ZM6.2 6v7.6h2.4V9.9c0-1 .2-2 1.4-2s1.2 1.2 1.2 2v3.7h2.4V9.4c0-2-.4-3.6-2.8-3.6-1.2 0-1.9.6-2.2 1.2V6H6.2Z" />,
  X: <path fillRule="evenodd" d="M12.6.8H15L9.7 6.8 16 15.2h-4.9L7.300 10.2 2.9 15.2H.500L6.100 8.7 0 .8H5L8.500 5.4 12.600.800ZM11.800 13.7H13.100L4.300 2.2H2.900L11.800 13.7Z" />,
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x=".8" y=".8" width="14.4" height="14.4" rx="4" />
      <circle cx="8" cy="8" r="3.3" />
      <circle cx="12.2" cy="3.8" r=".9" fill="currentColor" stroke="none" />
    </g>
  ),
  Facebook: <path d="M16 8a8 8 0 1 0-9.25 7.9V10.300H4.720V8h2.030V6.240c0-2 1.2-3.11 3.02-3.110.88 0 1.790.16 1.790.16v1.970h-1.01c-.99 0-1.300.620-1.3 1.25V8h2.220l-.36 2.3H9.250v5.600A8 8 0 0 0 16 8Z" />,
};

export default function SocialIcon({ name }) {
  const id = `ring-${name}`;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0.75" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor="#c08a3e" />
          <stop offset="0.5" stopColor="#8f3f7d" />
          <stop offset="1" stopColor="#6b3fb8" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="17.5" fill={`url(#${id})`} fillOpacity="0.22" stroke={`url(#${id})`} strokeOpacity="0.45" />
      <svg x="10" y="10" width="16" height="16" viewBox="0 0 16 16" color="#a4b4cb" fill="currentColor">
        {GLYPHS[name]}
      </svg>
    </svg>
  );
}
