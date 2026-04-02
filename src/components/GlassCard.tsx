"use client";

import type { ReactNode } from "react";

type GlassCardProps = {
  children: ReactNode;
  regionColor?: string;
  /** Stagger index for entrance animation delay */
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
  const borderColor = regionColor
    ? `${regionColor}30`
    : "rgba(255, 255, 255, 0.1)";

  const bgColor =
    variant === "highlight" && regionColor
      ? `${regionColor}12`
      : variant === "highlight"
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(255, 255, 255, 0.06)";

  return (
    <div
      className={`glass card-enter ${className}`}
      style={{
        borderColor,
        background: bgColor,
        animationDelay: `${index * 80}ms`,
      }}
    >
      {children}
    </div>
  );
}
