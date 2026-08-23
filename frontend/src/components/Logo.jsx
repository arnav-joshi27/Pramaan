export default function Logo({ size = 32, showText = true, textClass = "text-lg" }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="shieldGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22e0ff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <path
          d="M24 3 L42 10 V22 C42 33 34.5 41.5 24 45 C13.5 41.5 6 33 6 22 V10 Z"
          stroke="url(#shieldGrad)"
          strokeWidth="2"
          fill="rgba(34,224,255,0.05)"
        />
        <path
          d="M16 24 L21.5 29.5 L33 17"
          stroke="url(#shieldGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      {showText && (
        <span className={`font-display font-bold tracking-wide ${textClass}`}>
          PRA<span className="text-cyan-400">MAAN</span>
        </span>
      )}
    </div>
  );
}
