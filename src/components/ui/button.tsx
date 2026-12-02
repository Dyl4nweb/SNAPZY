"use client";

import React from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "accent" | "lavender" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#171717] text-[#FAF8F5] hover:bg-[#2E2E2E] border border-[#171717] shadow-sm",
  secondary:
    "bg-[#F1EEEA] text-[#222222] hover:bg-[#E7E2DC] border border-[#E5E0D8]",
  accent:
    "bg-[#E9AFC0] text-[#171717] hover:bg-[#DF9AB0] border border-[#DF9AB0] shadow-sm",
  lavender:
    "bg-[#B8A8DD] text-[#171717] hover:bg-[#A896D3] border border-[#A896D3] shadow-sm",
  outline:
    "bg-transparent text-[#222222] hover:bg-[#F1EEEA] border border-[#D8D2C9]",
  ghost: "bg-transparent text-[#222222] hover:bg-[#F1EEEA] border border-transparent",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 border border-rose-600 shadow-sm",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-full gap-1.5",
  md: "h-10 px-4.5 text-sm rounded-full gap-2",
  lg: "h-12 px-6 text-base rounded-full gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex cursor-pointer items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8A8DD] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 active:scale-[0.98] ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
