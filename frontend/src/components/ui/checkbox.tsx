"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

const Checkbox = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { onCheckedChange?: (checked: boolean) => void }
>(({ className, onCheckedChange, onChange, checked, ...props }, ref) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e)
    onCheckedChange?.(e.target.checked)
  }

  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        ref={ref}
        checked={checked}
        onChange={handleChange}
        className="sr-only peer"
        {...props}
      />
      <div
        className={cn(
          "h-4 w-4 shrink-0 rounded border border-zinc-600 bg-zinc-900 flex items-center justify-center",
          "peer-checked:bg-indigo-600 peer-checked:border-indigo-600",
          "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-zinc-950",
          "peer-disabled:opacity-50 peer-disabled:cursor-not-allowed",
          "transition-colors",
          className
        )}
      >
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </div>
    </label>
  )
})
Checkbox.displayName = "Checkbox"

export { Checkbox }
