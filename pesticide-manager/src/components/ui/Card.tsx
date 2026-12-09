import Link from "next/link";
import type { ReactNode } from "react";

export type CardVariant = "outlined" | "interactive";

interface CardProps {
  variant?: CardVariant;
  className?: string;
  children: ReactNode;
}

const baseOutlined =
  "bg-surface text-on-surface border border-outline-variant rounded-md p-gutter-lg";
const baseInteractive =
  "min-h-touch-target bg-surface text-on-surface border border-outline-variant rounded-md p-gutter-lg transition-colors duration-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function Card({
  variant = "outlined",
  className = "",
  children,
}: CardProps) {
  const variantClass = variant === "interactive" ? baseInteractive : baseOutlined;
  return (
    <article className={`${variantClass} ${className}`.trim()}>
      {children}
    </article>
  );
}

interface InteractiveCardLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export function InteractiveCardLink({
  href,
  className = "",
  children,
}: InteractiveCardLinkProps) {
  return (
    <Link href={href} className={`${baseInteractive} ${className}`.trim()}>
      {children}
    </Link>
  );
}
