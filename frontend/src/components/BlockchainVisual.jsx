import { motion } from "framer-motion";

// Reusable animated blockchain/credential integrity visual.
// Represents: Credential -> Hash -> Block -> Distributed Network -> Integrity Confirmed
export default function BlockchainVisual({ compact = false }) {
  const nodes = compact ? 4 : 6;
  const size = compact ? 220 : 380;

  // Main (non-compact) hero usage renders the Spline 3D blockchain animation
  // as a large, borderless, edge-blended cinematic visual (no card/iframe
  // chrome). Compact usages (student dashboard, credential details) keep
  // the original SVG dot-chain animation.
  if (!compact) {
    return (
      <div className="absolute inset-0 w-full h-full pointer-events-none lg:pointer-events-auto">
        <iframe
          src="https://my.spline.design/blockchain-bv75hqZwsyCTMjoOKmJ5Jp3z/"
          frameBorder="0"
          width="100%"
          height="100%"
          style={{ display: "block", border: "none", background: "transparent" }}
          title="Blockchain 3D animation"
        />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center" style={{ height: size * 0.55 }}>
      <svg viewBox="0 0 400 220" width="100%" height="100%" className="max-w-full">
        <defs>
          <linearGradient id="chainGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22e0ff" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* connecting line */}
        <motion.line
          x1="30" y1="110" x2="370" y2="110"
          stroke="url(#chainGrad)" strokeWidth="1.5" strokeDasharray="4 6" opacity="0.5"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: "easeInOut" }}
        />

        {Array.from({ length: nodes }).map((_, i) => {
          const x = 40 + (i * (320 / (nodes - 1)));
          return (
            <g key={i}>
              <motion.circle
                cx={x} cy={110} r="16"
                fill="rgba(10,15,30,0.9)" stroke="url(#chainGrad)" strokeWidth="2"
                filter="url(#glow)"
                animate={{ scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
              />
              <motion.circle
                cx={x} cy={110} r="5" fill="#22e0ff"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.2 }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
