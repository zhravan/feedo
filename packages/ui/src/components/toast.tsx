import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "error" | "warning";
  children?: ReactNode;
}

export function Toast({ variant = "default", className, children, ...props }: ToastProps) {
  const variantStyles = {
    default: "bg-card border-border",
    success: "bg-green-500 border-green-600 text-white",
    error: "bg-destructive border-destructive text-destructive-foreground",
    warning: "bg-yellow-500 border-yellow-600 text-white",
  };

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-full max-w-md rounded-lg border shadow-lg p-4",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

