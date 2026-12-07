import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
import SvgBlobMask from "@/components/atoms/SvgBlobMask";
import { cn } from "@/lib/utils";

const plans = [
  {
    id: "site",
    label: "Site plan",
    src: "/health-centre/site-plan.png",
    width: 1542,
    height: 1180,
    alt: "Site plan showing the proposed hub, community plaza, landscaping and padel court",
  },
  {
    id: "ground-floor",
    label: "Ground floor",
    src: "/health-centre/ground-floor-plan.png",
    width: 2374,
    height: 1544,
    alt: "Ground-floor plan showing consulting rooms, treatment rooms, the waiting area, coffee shop and pharmacy",
  },
  {
    id: "first-floor",
    label: "First floor",
    src: "/health-centre/first-floor-plan.png",
    width: 2276,
    height: 1426,
    alt: "First-floor plan showing the community hall, wellbeing studios, meeting room and staff facilities",
  },
];

gsap.registerPlugin(ScrollTrigger);

export default function HealthCentrePlans({ className }: { className?: string }) {
  const plansRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = plansRef.current;
    if (
      !root ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const context = gsap.context(() => {
      const section = root.closest(".timeline-step") ?? root;
      // Keep the pinned step's dot above the incoming connector.
      gsap.set(section, { zIndex: 20 });
      const titles = root.querySelectorAll(".plan-title");
      const images = root.querySelectorAll(".plan-image");
      const links = root.querySelectorAll(".plan-link");
      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top 20%",
          end: "+=1200",
          pin: true,
          pinType: "fixed",
          scrub: 0.3,
        },
      });

      for (let index = 1; index < plans.length; index++) {
        const start = index - 1;
        story.to(images[index - 1], { autoAlpha: 0, duration: 1 }, start);
        story.to(images[index], { autoAlpha: 1, duration: 1 }, start);
        story.to(
          titles[index - 1],
          { autoAlpha: 0, y: -24, duration: 0.5 },
          start,
        );
        story.fromTo(
          titles[index],
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.5, immediateRender: false },
          start + 0.5,
        );
        story.set(links[index - 1], { autoAlpha: 0 }, start + 0.5);
        story.set(links[index], { autoAlpha: 1 }, start + 0.5);
      }
    }, root);

    return () => context.revert();
  }, []);

  return (
    <div ref={plansRef} className={cn("grid motion-reduce:gap-8", className)}>
      {plans.map((plan, index) => {
        const visibility = index === 0
          ? ""
          : "invisible opacity-0 motion-reduce:visible motion-reduce:opacity-100";
        return (
          <figure
            key={plan.id}
            className="col-start-1 row-start-1 min-w-0 motion-reduce:col-auto motion-reduce:row-auto"
          >
            <figcaption className="relative z-20 mx-8 grid w-fit max-w-full overflow-hidden sm:mx-12">
              <h3 className={cn("plan-title py-1 text-primary", visibility)}>
                {plan.label}
              </h3>
            </figcaption>
            <SvgBlobBg>
              <SvgBlobMask
                className={cn("plan-image timeline-photo relative z-20", visibility)}
              >
                <img
                  src={plan.src}
                  alt={plan.alt}
                  width={plan.width}
                  height={plan.height}
                  loading="lazy"
                  decoding="async"
                  className="block size-full object-cover"
                />
              </SvgBlobMask>
            </SvgBlobBg>
            <a
              href={plan.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${plan.label.toLowerCase()} drawing in a new tab`}
              className={cn(
                "plan-link relative z-20 mx-8 inline-block text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:mx-12",
                visibility,
              )}
            >
              Open drawing in a new tab
            </a>
          </figure>
        );
      })}
    </div>
  );
}
