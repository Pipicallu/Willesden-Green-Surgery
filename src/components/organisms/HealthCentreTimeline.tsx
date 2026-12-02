import { useEffect, useRef, useState } from "react";
import TimelineStep from "@/components/molecules/TimelineStep";

export default function HealthCentreTimeline() {
  const blobPath = `
    M 38 6
    C 62 6, 94 13, 94 37
    C 94 61, 86 91, 62 91
    C 38 91, 5 90, 5 66
    C 5 42, 14 6, 38 6
    Z
  `;

  // Dot centres measured relative to the SVG.
  const [points, setPoints] = useState<{ id: string; x: number; y: number }[]>(
    [],
  );
  const [viewBox, setViewBox] = useState("0 0 600 400");
  const path = points
    .map((point, index) => {
      // Start the path at the first dot.
      if (index === 0) {
        return `M ${point.x} ${point.y}`;
      }

      const previous = points[index - 1];
      const middleY = (previous.y + point.y) / 2;

      return `
      C ${previous.x} ${middleY},
        ${point.x} ${middleY},
        ${point.x} ${point.y}
    `;
    })
    .join(" ");
  const SVGref = useRef<SVGSVGElement>(null);
  const firstDotRef = useRef<HTMLSpanElement>(null);
  const secondDotRef = useRef<HTMLSpanElement>(null);
  const thirdDotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const svg = SVGref.current;
    const firstDot = firstDotRef.current;
    const secondDot = secondDotRef.current;
    const thirdDot = thirdDotRef.current;

    if (!svg || !firstDot || !secondDot || !thirdDot) return;

    const dots = [firstDot, secondDot, thirdDot];

    const measureDots = () => {
      const svgBounds = svg.getBoundingClientRect();
      if (!svgBounds.width || !svgBounds.height) return;
      setViewBox(`0 0 ${svgBounds.width} ${svgBounds.height}`);

      const measuredPoints = dots.map((dot, index) => {
        const dotBounds = dot.getBoundingClientRect();

        return {
          id: String(index + 1).padStart(2, "0"),
          x: dotBounds.left - svgBounds.left + dotBounds.width / 2,
          y: dotBounds.top - svgBounds.top + dotBounds.height / 2,
        };
      });

      setPoints(measuredPoints);
    };

    measureDots();
    const observer = new ResizeObserver(measureDots);
    observer.observe(svg);

    return () => observer.disconnect();
  }, []);

  console.log("Timeline points:", points);

  return (
    <div className="relative isolate w-full" data-timeline>
      <svg
        ref={SVGref}
        viewBox={viewBox}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 size-full"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={path} stroke="var(--pale-teal)" strokeWidth={16} />

          <path d={path} stroke="var(--deep-teal)" strokeWidth={2} />
        </g>
      </svg>

      <div className="relative space-y-16">
        <TimelineStep
          stepNumber="01"
          eyebrow="The opportunity"
          title="First, we need room to grow."
          description="More space would help us meet the growing needs of our community."
          img="/health-center-3d.png"
          blobPath={blobPath}
          dotRef={firstDotRef}
        />
        <TimelineStep
          stepNumber="02"
          eyebrow="The vision"
          title="More than a place to see your GP."
          description="Healthcare, wellbeing and community life, together."
          img="/health-center-3d.png"
          blobPath={blobPath}
          reverse
          dotRef={secondDotRef}
        />
        <TimelineStep
          stepNumber="03"
          eyebrow="The location"
          title="Right here, by Gladstone Park."
          description="Explore the proposed location and its connections to the local community."
          img="/health-center-3d.png"
          blobPath={blobPath}
          dotRef={thirdDotRef}
        />
      </div>
    </div>
  );
}
