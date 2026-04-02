import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "oauth";

export function Button({
  children,
  className = "",
  variant = "primary",
  loading,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
  loading?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:pointer-events-none disabled:opacity-50";
  const styles: Record<Variant, string> = {
    primary:
      "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-glow hover:from-sky-400 hover:to-cyan-400 hover:shadow-glow-lg",
    secondary:
      "border border-cyan-400/40 bg-cyan-400/10 text-cyan-100 hover:border-cyan-300/60 hover:bg-cyan-400/15",
    ghost: "text-cyan-200/90 hover:bg-white/5",
    oauth:
      "border border-cyan-400/25 bg-slate-900/40 text-slate-200 backdrop-blur-sm hover:border-cyan-400/45 hover:bg-slate-800/50",
  };
  return (
    <button
      type="button"
      className={`${base} ${styles[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </button>
  );
}
