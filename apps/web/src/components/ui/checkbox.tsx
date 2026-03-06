"use client";

import { forwardRef } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, checked, onCheckedChange, "aria-label": ariaLabel, ...props }, ref) => {
    return (
      <label className={cn("relative inline-flex cursor-pointer", className)}>
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          aria-label={ariaLabel}
          className="peer sr-only"
          {...props}
        />
        <span className="flex h-4 w-4 items-center justify-center rounded border border-border bg-surface-elevated transition-colors peer-checked:border-transparent peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
          {checked ? <Check size={12} className="text-white" strokeWidth={3} /> : null}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
