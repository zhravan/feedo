import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export function Toolbar({ className, ...props }: ToolbarProps) {
  return (
    <div
      className={cn(
        "flex items-center space-x-2 border-b border-border bg-card px-4 py-2",
        className
      )}
      {...props}
    />
  );
}

