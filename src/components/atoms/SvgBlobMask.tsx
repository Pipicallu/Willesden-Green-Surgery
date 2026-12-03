import type { ReactNode } from "react";

interface SvgBlobMaskProps {
  d?: string;
  children: ReactNode;
  viewBox?: string;
  className?: string;
}

const defaultBlobPath = `
  M 38 6
  C 62 6, 94 13, 94 37
  C 94 61, 86 91, 62 91
  C 38 91, 5 90, 5 66
  C 5 42, 14 6, 38 6
  Z
`;

export default function SvgBlobMask({
  d = defaultBlobPath,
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
