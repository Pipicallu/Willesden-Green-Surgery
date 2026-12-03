import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";

export default function HealthCentreProgramme() {
  return (
    <SvgBlobBg className="p-3 sm:p-6">
      <AppearOnScrollWrapper className="relative z-20">
        <figure>
          <div
            role="region"
            aria-label="Project programme milestones"
            tabIndex={0}
            className="overflow-x-auto overscroll-x-contain rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <img
              src="/health-centre/WGS-hub-project-timeline.png"
              alt="Eight proposed milestones, from the NHS Brent estates review in April 2023 to estimated completion in August 2028. Dates are indicative."
              width={4800}
              height={1800}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full min-w-[60rem] max-w-none"
            />
          </div>
          <figcaption className="mt-3 text-sm text-primary/80 xl:hidden">
            Scroll across to view all eight milestones.
          </figcaption>
        </figure>
      </AppearOnScrollWrapper>
    </SvgBlobBg>
  );
}
