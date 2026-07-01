// components/ui/GlassCard.tsx — frosted surface primitive.
import type { HTMLAttributes } from "react";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
}

export function GlassCard({ strong, className = "", children, ...props }: GlassCardProps) {
  return (
    <div
      className={`${strong ? "glass-strong" : "glass"} rounded-3xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
