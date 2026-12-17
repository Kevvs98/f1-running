// src/ui/Logo.tsx — trazada que pasa por el ápice de una curva
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="apex-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#131a2a" />
      <path d="M14 50 C 24 50, 26 16, 32 16 S 40 50, 50 50" fill="none" stroke="url(#apex-g)" strokeWidth="7" strokeLinecap="round" />
      <circle cx="32" cy="16" r="4.5" fill="#fff" />
    </svg>
  );
}
