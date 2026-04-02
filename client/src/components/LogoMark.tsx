export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-cyan-400/60 bg-slate-950/50 shadow-glow backdrop-blur-md ${className}`}
      aria-hidden
    >
      <div
        className="pointer-events-none absolute inset-1 rounded-full opacity-60"
        style={{
          boxShadow:
            "inset 0 0 20px rgba(34, 211, 238, 0.15), 0 0 24px rgba(34, 211, 238, 0.2)",
        }}
      />
      <svg
        width="40"
        height="40"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative"
      >
        <path
          d="M8 22V10l4 8 4-8v12"
          stroke="#22d3ee"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="14" r="2" fill="#22d3ee" />
      </svg>
    </div>
  );
}
