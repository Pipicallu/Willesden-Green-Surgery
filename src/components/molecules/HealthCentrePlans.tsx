import { useId, useRef, useState, type KeyboardEvent } from "react";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";

const plans = [
  {
    id: "site",
    label: "Site",
    caption: "Proposed site plan",
    src: "/health-centre/site-plan.png",
    width: 1542,
    height: 1180,
    alt: "Site plan showing the proposed hub, community plaza, landscaping and padel court",
  },
  {
    id: "ground-floor",
    label: "Ground floor",
    caption: "Proposed ground floor",
    src: "/health-centre/ground-floor-plan.png",
    width: 2374,
    height: 1544,
    alt: "Ground-floor plan showing consulting rooms, treatment rooms, the waiting area, coffee shop and pharmacy",
  },
  {
    id: "first-floor",
    label: "First floor",
    caption: "Proposed first floor",
    src: "/health-centre/first-floor-plan.png",
    width: 2276,
    height: 1426,
    alt: "First-floor plan showing the community hall, wellbeing studios, meeting room and staff facilities",
  },
];

export default function HealthCentrePlans() {
  const instanceId = useId();
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % plans.length;
        break;
      case "ArrowLeft":
        next = (index - 1 + plans.length) % plans.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = plans.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <SvgBlobBg>
      <div
        role="tablist"
        aria-label="Hub plans"
        className="relative z-20 mb-5 flex gap-1 sm:gap-2"
      >
        {plans.map((plan, index) => (
          <button
            key={plan.id}
            id={`${instanceId}-tab-${plan.id}`}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls={`${instanceId}-panel-${plan.id}`}
            tabIndex={selected === index ? 0 : -1}
            ref={(tab) => {
              tabRefs.current[index] = tab;
            }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`min-h-11 min-w-0 flex-1 cursor-pointer rounded-full border px-1 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3 sm:text-base ${selected === index ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-primary/20 bg-muted text-primary hover:border-primary/40 hover:bg-accent"}`}
          >
            {plan.label}
          </button>
        ))}
      </div>

      {plans.map((plan, index) => (
        <div
          key={plan.id}
          id={`${instanceId}-panel-${plan.id}`}
          role="tabpanel"
          aria-labelledby={`${instanceId}-tab-${plan.id}`}
          hidden={selected !== index}
          tabIndex={0}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <figure>
            <AppearOnScrollWrapper className="relative z-20">
              <img
                src={plan.src}
                alt={plan.alt}
                width={plan.width}
                height={plan.height}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-lg"
              />
            </AppearOnScrollWrapper>
            <figcaption className="relative z-20 mt-4 w-fit max-w-full text-primary/80">
              {plan.caption}
            </figcaption>
          </figure>
          <a
            href={plan.src}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-20 mt-4 inline-block text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Open drawing in a new tab
          </a>
        </div>
      ))}
    </SvgBlobBg>
  );
}
