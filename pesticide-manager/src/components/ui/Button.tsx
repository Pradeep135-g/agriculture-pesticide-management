import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "secondary-neutral" | "icon";
export type ButtonSize = "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "min-h-touch-target w-full px-gutter-lg py-gutter-md rounded bg-primary text-on-primary font-label inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-status-ok focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:opacity-90 disabled:bg-surface-container-high disabled:text-outline disabled:cursor-not-allowed",
  secondary:
    "min-h-touch-target w-full px-gutter-lg py-gutter-md rounded bg-surface text-primary border border-outline-variant font-label inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed",
  "secondary-neutral":
    "min-h-touch-target w-full px-gutter-lg py-gutter-md rounded bg-surface text-on-surface border border-outline-variant font-label inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change ease-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed",
  icon: "min-h-touch-target min-w-touch-target rounded bg-surface text-on-surface border border-outline-variant inline-flex items-center justify-center shrink-0 transition-colors duration-state-change ease-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "text-label-md",
  lg: "text-label-lg",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "lg",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const sizeClass = variant === "icon" ? "" : sizeClasses[size];
  return (
    <button
      type={type}
      className={`${variantClasses[variant]} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps {
  href: string;
  variant?: Exclude<ButtonVariant, "icon">;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function LinkButton({
  href,
  variant = "primary",
  size = "lg",
  className = "",
  children,
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={`${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim()}
    >
      {children}
    </Link>
  );
}
