import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SvgBlobBgProps {
  d?: string;
  children: ReactNode;
  viewBox?: string;
  className?: string;
  backgroundClassName?: string;
}

const defaultBackgroundPath = `
  M 61 6
  C 85 6, 96 33, 96 57
  C 96 81, 59 94, 35 94
  C 11 94, 5 64, 5 40
  C 5 16, 37 6, 61 6
  Z
`;

export default function SvgBlobBg({
  d = defaultBackgroundPath,
  children,
  viewBox = "0 0 100 100",
  className,
  backgroundClassName,
}: SvgBlobBgProps) {
  return (
    <div
      className={cn("relative w-full min-w-0 p-4 sm:p-6", className)}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className={cn(
          "pointer-events-none absolute inset-0 z-0 size-full text-icon-background",
          backgroundClassName,
        )}
      >
        <path d={d} fill="currentColor" />
      </svg>
      <div className="relative min-w-0">{children}</div>
    </div>
  );
}
