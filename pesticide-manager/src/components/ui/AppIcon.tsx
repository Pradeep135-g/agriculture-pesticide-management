import type { CSSProperties } from "react";

export type AppIconSize = "sm" | "md" | "lg" | "xl";

const sizeClassMap: Record<AppIconSize, string> = {
  sm: "text-label-md",
  md: "text-title-md",
  lg: "text-headline-md",
  xl: "text-headline-lg",
};

interface AppIconProps {
  name: string;
  size?: AppIconSize;
  filled?: boolean;
  className?: string;
}

export function AppIcon({
  name,
  size = "lg",
  filled = false,
  className = "",
}: AppIconProps) {
  const style: CSSProperties | undefined = filled
    ? { fontVariationSettings: "'FILL' 1" }
    : undefined;

  return (
    <span
      className={`material-symbols-outlined ${sizeClassMap[size]} ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
