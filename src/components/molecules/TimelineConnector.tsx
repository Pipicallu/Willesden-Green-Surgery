import { useEffect, useId, useRef, type RefObject } from "react";

type Props = {
  fromRef: RefObject<HTMLSpanElement | null>;
  toRef: RefObject<HTMLSpanElement | null>;
};

export default function TimelineConnector({ fromRef, toRef }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const maskId = useId();

  useEffect(() => {
    const svg = svgRef.current;
    const fromDot = fromRef.current;
    const toDot = toRef.current;
    if (!svg || !fromDot || !toDot) return;
    const connectedSteps = [fromDot, toDot].map((dot) =>
      dot.closest(".timeline-step"),
    );
    let active = true;
    let previousMask = "";

    const measure = () => {
      if (!active) return;
      const bounds = svg.getBoundingClientRect();
      if (!bounds.width) return;
      const [from, to] = [fromDot, toDot].map((dot) => {
        const point = dot.getBoundingClientRect();
        return {
          x: point.left + point.width / 2 - bounds.left,
          y: point.top + point.height / 2 - bounds.top,
        };
      });
      const middleY = (from.y + to.y) / 2;
      const path = `M ${from.x} ${from.y} C ${from.x} ${middleY}, ${to.x} ${middleY}, ${to.x} ${to.y}`;

      // Cutouts hide the line behind text belonging to either connected step.
      const textAreas = connectedSteps.flatMap((step) => {
        if (!step) return [];
        const fullWidthCopy = step.getAttribute("data-timeline-layout") === "full"
          ? step.querySelectorAll<HTMLElement>(".timeline-copy")
          : [];
        const graphicText = step.querySelectorAll<HTMLElement>(
          ".timeline-graphic figcaption, .timeline-graphic a",
        );
        return [...fullWidthCopy, ...graphicText].flatMap((element) => {
          const area = element.getBoundingClientRect();
          if (!area.width || !area.height) return [];
          const paddingLeft = parseFloat(getComputedStyle(element).paddingLeft);
          return [
            {
              x: area.left + paddingLeft - bounds.left - 8,
              y: area.top - bounds.top - 8,
              width: area.width - paddingLeft + 16,
              height: area.height + 16,
            },
          ];
        });
      });

      // The SVG and its mask extend beyond this step to the following dot.
      const height = Math.ceil(Math.max(from.y, to.y) + 16);
      const viewBox = `0 0 ${bounds.width} ${height}`;
      if (svg.style.height !== `${height}px`) svg.style.height = `${height}px`;
      if (svg.getAttribute("viewBox") !== viewBox) {
        svg.setAttribute("viewBox", viewBox);
      }
      svg.querySelectorAll("path").forEach((element) => {
        if (element.getAttribute("d") !== path) element.setAttribute("d", path);
      });

      const maskSignature = JSON.stringify(textAreas);
      const mask = svg.querySelector("[data-connector-mask]");
      if (mask && previousMask !== maskSignature) {
        mask.replaceChildren(
          ...textAreas.map((area) => {
            const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            Object.entries(area).forEach(([name, value]) => {
              rect.setAttribute(name, String(value));
            });
            rect.setAttribute("fill", "black");
            return rect;
          }),
        );
        previousMask = maskSignature;
      }
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    const timeline = svg.closest("[data-timeline]");
    if (timeline) observer.observe(timeline);
    connectedSteps.forEach((step) => {
      if (!step) return;
      observer.observe(step);
      step.querySelectorAll(".timeline-copy, .timeline-graphic").forEach((element) => {
        observer.observe(element);
      });
    });
    document.fonts.ready.then(measure);

    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener("scroll", measure);
    };
  }, [fromRef, toRef]);

  return (
    <svg
      ref={svgRef}
      data-timeline-connector
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full overflow-visible"
      preserveAspectRatio="none"
    >
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100%"
          height="100%"
        >
          <rect width="100%" height="100%" fill="white" />
          <g data-connector-mask />
        </mask>
      </defs>
      <g
        mask={`url(#${maskId})`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="" stroke="var(--pale-teal)" strokeWidth={16} />
        <path d="" stroke="var(--deep-teal)" strokeWidth={2} />
      </g>
    </svg>
  );
}
