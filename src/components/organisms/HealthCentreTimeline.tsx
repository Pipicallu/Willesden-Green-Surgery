import { useEffect, useId, useRef, useState } from "react";
import TimelineStep, {
  type TimelineStepProps,
} from "@/components/molecules/TimelineStep";
import { Button } from "@/components/atoms/button";
import HealthCentreFaq from "@/components/organisms/HealthCentreFaq";
import HealthCentreLocationMap from "@/components/molecules/HealthCentreLocationMap";
import HealthCentrePlans from "@/components/molecules/HealthCentrePlans";
import HealthCentreThanks from "@/components/organisms/HealthCentreThanks";
import HealthCentreWhyNewHome from "@/components/organisms/HealthCentreWhyNewHome";
import HealthCentreOfferings from "@/components/organisms/HealthCentreOfferings";
import HealthCentreProgramme from "@/components/molecules/HealthCentreProgramme";
import HealthCentreTeamPhoto from "@/components/molecules/HealthCentreTeamPhoto";
import { projectEmailHref } from "@/lib/healthCentreFaqs";

const steps: TimelineStepProps[] = [
  {
    stepNumber: "01",
    eyebrow: "The opportunity",
    title: "First, we need\nroom to grow.",
    description:
      "Our surgery serves 15,000 people. Its clinical space can no longer meet the need.",
    alternateDescription:
      "That's where the disused Gladstone Centre comes in: a pre-war building in disrepair, located on Metropolitan Open Land. The proposal is to demolish the existing structures and create a modern health and community hub.",
    img: "/health-centre/willesden-green-plus-team.png",
    alternateImg: "/health-centre/gladstone-site.jpeg",
    imgAlt: "The Willesden Green Plus team outside their current surgery",
    alternateImgAlt: "The proposed Gladstone Centre site on Anson Road",
    imageClassName: " brightness-90",
    animationClassName: "animate-image",
    // children: <HealthCentreWhyNewHome />,
  },
  {
    stepNumber: "02",
    eyebrow: "The vision",
    title: "More than a place\nto see your GP.",
    description:
      "Bring healthcare, wellbeing and community life together, under one roof.",
    img: "/health-centre/proposed-hub.jpg",
    imgAlt:
      "Architectural visualisation of the proposed health and wellbeing hub",
    reverse: true,
    children: <HealthCentreOfferings />,
  },
  {
    stepNumber: "03",
    eyebrow: "The location",
    title: "Right here,\nby Gladstone Park.",
    description: "The proposal would give a disused local site a new purpose.",
    graphic: <HealthCentreLocationMap />,
  },
  {
    stepNumber: "04",
    eyebrow: "The plans",
    title: "Here’s how it\ncomes together.",
    description:
      "Explore how care, shared spaces and outdoor life could fit into the site.",
    graphic: <HealthCentrePlans />,
    reverse: true,
  },
  {
    stepNumber: "05",
    eyebrow: "The timeline",
    title: "A path from\nproposal to delivery.",
    description:
      "The proposal sets out an indicative programme. Each next step depends on the process ahead.",
    wide: true,
    graphic: <HealthCentreProgramme />,
  },
  {
    stepNumber: "06",
    eyebrow: "Community engagement",
    title: "Shaped with\nlocal voices.",
    description:
      "Patients and community organisations have been helping shape the space.",
    img: "/health-centre/community-meeting.jpg",
    imgAlt:
      "Patients and local residents attending a meeting about the proposed hub",
    reverse: true,
  },
  {
    stepNumber: "07",
    eyebrow: "Special thanks",
    title: "Moving forward\ntakes a shared effort.",
    description:
      "Council and NHS colleagues have helped secure a future for the practice.",
    graphic: <HealthCentreTeamPhoto />,
    children: <HealthCentreThanks />,
  },
  {
    stepNumber: "08",
    eyebrow: "Your voice",
    title: "Your views belong\nin this story, too.",
    description:
      "Have a question, an idea or a concern? Contact the project team.",
    img: "/health-centre/gladstone-park.jpg",
    imgAlt: "A tree-lined path through Gladstone Park",
    reverse: true,
    children: (
      <Button
        href={projectEmailHref}
        size="lg"
        className="h-auto min-h-12 whitespace-normal px-6 py-3"
      >
        Email the project team
      </Button>
    ),
  },
  {
    id: "health-centre-questions",
    stepNumber: "09",
    eyebrow: "Your questions",
    title: "Let’s make things clear.",
    description: "Start with the questions that matter to you.",
    children: <HealthCentreFaq />,
  },
];

type Point = { x: number; y: number };
type TextArea = Point & { width: number; height: number };

function curveBetween(from: Point, to: Point) {
  const middleY = (from.y + to.y) / 2;
  return `C ${from.x} ${middleY}, ${to.x} ${middleY}, ${to.x} ${to.y}`;
}

export default function HealthCentreTimeline() {
  const [textAreas, setTextAreas] = useState<TextArea[]>([]);
  const [viewBox, setViewBox] = useState("0 0 600 400");
  const lineMaskId = useId();
  const SVGref = useRef<SVGSVGElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const svg = SVGref.current;
    const dots = dotRefs.current.filter(
      (dot): dot is HTMLSpanElement => dot !== null,
    );
    if (!svg || dots.length !== steps.length) return;
    let active = true;

    const measureDots = () => {
      if (!active) return;
      const svgBounds = svg.getBoundingClientRect();
      if (!svgBounds.width || !svgBounds.height) return;
      setViewBox(`0 0 ${svgBounds.width} ${svgBounds.height}`);

      const measuredPoints = dots.map((dot) => {
        const dotBounds = dot.getBoundingClientRect();
        return {
          x: dotBounds.left - svgBounds.left + dotBounds.width / 2,
          y: dotBounds.top - svgBounds.top + dotBounds.height / 2,
        };
      });

      const path = measuredPoints
        .map((point, index) =>
          index === 0
            ? `M ${point.x} ${point.y}`
            : curveBetween(measuredPoints[index - 1], point),
        )
        .join(" ");

      svg.querySelectorAll("path").forEach((element) => {
        element.setAttribute("d", path);
      });
      // Hide the line beneath text and controls without adding bends around them.
      const fullWidthCopy = dots.flatMap((dot) => {
        const step = dot.closest<HTMLElement>(".timeline-step");
        if (
          !step ||
          !["full", "wide"].includes(step.dataset.timelineLayout ?? "")
        )
          return [];
        const copy = step.querySelector<HTMLElement>(".timeline-copy");
        return copy ? [copy] : [];
      });
      const graphicText =
        svg.parentElement?.querySelectorAll<HTMLElement>(
          ".timeline-graphic figcaption, .timeline-graphic a",
        ) ?? [];
      setTextAreas(
        [...fullWidthCopy, ...graphicText].flatMap((element) => {
          const bounds = element.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return [];
          const paddingLeft = parseFloat(getComputedStyle(element).paddingLeft);
          return [
            {
              x: bounds.left - svgBounds.left + paddingLeft - 8,
              y: bounds.top - svgBounds.top - 8,
              width: bounds.width - paddingLeft + 16,
              height: bounds.height + 16,
            },
          ];
        }),
      );
    };

    measureDots();
    window.addEventListener("scroll", measureDots, { passive: true });
    const observer = new ResizeObserver(measureDots);
    observer.observe(svg);
    // Individual steps can reflow even when the overall height stays the same.
    dots.forEach((dot) => {
      const step = dot.closest(".timeline-step");
      if (step) observer.observe(step);
    });
    document.fonts.ready.then(measureDots);

    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener("scroll", measureDots);
    };
  }, []);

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
        <defs>
          <mask id={lineMaskId} maskUnits="userSpaceOnUse">
            <rect width="100%" height="100%" fill="white" />
            {textAreas.map((area, index) => (
              <rect key={index} {...area} fill="black" />
            ))}
          </mask>
        </defs>
        <g
          mask={`url(#${lineMaskId})`}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="" stroke="var(--pale-teal)" strokeWidth={16} />

          <path d="" stroke="var(--deep-teal)" strokeWidth={2} />
        </g>
      </svg>

      <div className="relative space-y-16">
        {steps.map((step, index) => (
          <TimelineStep
            key={step.stepNumber}
            {...step}
            dotRef={(dot) => {
              dotRefs.current[index] = dot;
            }}
          />
        ))}
      </div>
    </div>
  );
}
