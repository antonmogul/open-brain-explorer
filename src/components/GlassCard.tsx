"use client";

import type { ReactNode } from "react";

type GlassCardProps = {
  children: ReactNode;
  regionColor?: string;
  index?: number;
  className?: string;
  variant?: "default" | "highlight";
};

export default function GlassCard({
  children,
  regionColor,
  index = 0,
  className = "",
  variant = "default",
}: GlassCardProps) {
  const isHighlight = variant === "highlight";
  const cardClass = isHighlight ? "glass-card-highlight" : "glass-card";

  return (
    <div
      className={`${cardClass} animate-slide-up ${className}`}
      style={{
        borderColor: regionColor ? `${regionColor}20` : undefined,
        animationDelay: `${150 + index * 100}ms`,
        ...(isHighlight && regionColor
          ? { background: `${regionColor}08` }
          : {}),
      }}
    >
      {children}
    </div>
  );
}
