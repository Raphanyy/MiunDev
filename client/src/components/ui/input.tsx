import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        ref={ref}
        {...props}
        style={{
          color: '#ffffff !important',
          backgroundColor: 'rgba(40, 40, 40, 0.9) !important',
          borderColor: 'rgba(100, 100, 100, 0.4) !important',
          caretColor: '#ffffff',
          ...props.style
        }}
        onFocus={(e) => {
          e.target.style.color = '#ffffff';
          e.target.style.backgroundColor = 'rgba(50, 50, 50, 0.95)';
          e.target.style.borderColor = '#FF5E3A';
          props.onFocus?.(e);
        }}
        onInput={(e) => {
          (e.target as HTMLInputElement).style.color = '#ffffff';
          props.onInput?.(e);
        }}
        onChange={(e) => {
          (e.target as HTMLInputElement).style.color = '#ffffff';
          props.onChange?.(e);
        }}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
