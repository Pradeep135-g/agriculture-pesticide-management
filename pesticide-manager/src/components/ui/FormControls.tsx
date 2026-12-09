import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { AppIcon } from "@/components/ui/AppIcon";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  rightSlot?: ReactNode;
}

export function TextField({
  label,
  id,
  error,
  hint,
  rightSlot,
  className = "",
  ...props
}: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="font-label text-label-md text-on-surface">
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`min-h-touch-target w-full px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border font-body text-body-lg placeholder:text-outline focus:outline-none focus:ring-2 ${
            error
              ? "border-status-blocked focus:ring-status-blocked focus:border-status-blocked"
              : "border-outline-variant focus:ring-primary focus:border-primary"
          } ${rightSlot ? "pr-14" : ""} ${className}`.trim()}
          {...props}
        />
        {rightSlot}
      </div>
      {hint && !error ? (
        <p id={hintId} className="font-body text-body-md text-on-surface-variant">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="font-label text-label-sm text-status-blocked"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  hideLabel?: boolean;
  children: ReactNode;
}

export function SelectField({
  label,
  id,
  hideLabel = false,
  className = "",
  children,
  ...props
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label
        htmlFor={id}
        className={
          hideLabel ? "sr-only" : "font-label text-label-md text-on-surface"
        }
      >
        {label}
      </label>
      <select
        id={id}
        className={`min-h-touch-target w-full px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${className}`.trim()}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

interface SegmentedControlProps<T extends string> {
  ariaLabel: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={
              active
                ? "min-h-touch-target px-gutter-md rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                : "min-h-touch-target px-gutter-md rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change hover:bg-tint hover:text-on-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            }
          >
            {opt.icon ? <AppIcon name={opt.icon} size="md" /> : null}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface FilterChipProps {
  label: string;
  pressed: boolean;
  onToggle: () => void;
  showCheckWhenActive?: boolean;
}

export function FilterChip({
  label,
  pressed,
  onToggle,
  showCheckWhenActive = false,
}: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={
        pressed
          ? "min-h-touch-target px-gutter-md py-gutter-xs rounded bg-tint text-on-tint border border-primary font-label text-label-md inline-flex items-center gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          : "min-h-touch-target px-gutter-md py-gutter-xs rounded bg-surface text-on-surface border border-outline-variant font-label text-label-md inline-flex items-center gap-gutter-xs transition-colors duration-state-change hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      }
    >
      {pressed && showCheckWhenActive ? (
        <AppIcon name="check" size="md" />
      ) : null}
      <span>{label}</span>
    </button>
  );
}
