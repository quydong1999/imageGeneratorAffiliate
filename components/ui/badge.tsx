import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-black text-white hover:bg-slate-800": variant === "default",
          "border-transparent bg-blue-50 text-blue-700 hover:bg-blue-100": variant === "secondary",
          "border-transparent bg-red-50 text-red-700 hover:bg-red-100": variant === "destructive",
          "border-transparent bg-green-50 text-green-700 hover:bg-green-100": variant === "success",
          "text-slate-900 border-slate-200": variant === "outline",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
