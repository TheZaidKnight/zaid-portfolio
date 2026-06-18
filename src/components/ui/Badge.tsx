import { clsx } from "clsx";

interface BadgeProps {
  children: string;
  color?: "cyan" | "violet" | "default";
  size?: "sm" | "md";
}

const colorMap = {
  cyan: "bg-cyan-500/10 text-[var(--cyan)] border-cyan-500/25",
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/25",
  default: "bg-white/5 text-[var(--text-secondary)] border-white/10",
};

export default function Badge({ children, color = "default", size = "sm" }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border font-mono tracking-wide transition-all duration-200 hover:scale-105",
        colorMap[color],
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
      )}
    >
      {children}
    </span>
  );
}
