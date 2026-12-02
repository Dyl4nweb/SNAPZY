import React from "react";

export function Card({
  className = "",
  variant = "default",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "dark";
}) {
  const surfaceClass =
    variant === "dark"
      ? "border-[#171717] bg-[#171717] text-[#FAF8F5]"
      : "border-[#E5E0D8] bg-[#FFFFFF]/90 text-[#222222] backdrop-blur-sm";

  return (
    <div
      className={`rounded-3xl border ${surfaceClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "default",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "default" | "pink" | "lavender" | "dark" | "success" | "warning";
  className?: string;
}) {
  const tones = {
    default: "bg-[#F1EEEA] text-[#222222] border-[#E5E0D8]",
    pink: "bg-[#E9AFC0] text-[#171717] border-[#DF9AB0]",
    lavender: "bg-[#B8A8DD]/35 text-[#2E214D] border-[#B8A8DD]",
    dark: "bg-[#171717] text-[#FAF8F5] border-[#171717]",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-[#E8E2DA] ${className}`}
      aria-hidden="true"
    />
  );
}
