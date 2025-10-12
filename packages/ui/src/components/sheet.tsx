import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface SheetProps extends HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  onClose?: () => void;
  side?: "left" | "right" | "top" | "bottom";
  children?: ReactNode;
}

export function Sheet({
  open,
  onClose,
  side = "right",
  className,
  children,
  ...props
}: SheetProps) {
  if (!open) return null;

  const sideStyles = {
    left: "left-0 top-0 h-full w-3/4 max-w-sm",
    right: "right-0 top-0 h-full w-3/4 max-w-sm",
    top: "top-0 left-0 w-full h-3/4 max-h-96",
    bottom: "bottom-0 left-0 w-full h-3/4 max-h-96",
  };

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose?.()}
      />
      <div
        className={cn(
          "fixed z-50 bg-card shadow-lg transition-transform",
          sideStyles[side],
          className
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}

export function SheetHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col space-y-2 p-6", className)} {...props} />;
}

export function SheetTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-lg font-semibold", className)} {...props} />;
}

export function SheetContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-0", className)} {...props} />;
}
