import type { ReactNode } from "react";

interface SvgBlobMaskProps {
  d: string;
  children: ReactNode;
  viewBox?: string;
  className?: string;
}

export default function SvgBlobMask({
  d,
  children,
  viewBox = "0 0 100 100",
  className,
}: SvgBlobMaskProps) {
  const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${viewBox}"
      preserveAspectRatio="none"
    >
      <path d="${d}" fill="white" />
    </svg>
  `;

  const maskUrl = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  return (
    <div
      className={className}
      style={{
        maskImage: `url("${maskUrl}")`,
        maskMode: "alpha",
        maskSize: "100% 100%",
        maskPosition: "center",
        maskRepeat: "no-repeat",
      }}
    >
      {children}
    </div>
  );
}
