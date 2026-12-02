import type { Ref } from "react";
import SvgBlobMask from "@/components/atoms/SvgBlobMask";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
export default function TimelineStep({
  stepNumber,
  eyebrow,
  title,
  description,
  img,
  blobPath,
  backgroundBlobPath,
  reverse = false,
  dotRef,
}: {
  stepNumber: string;
  eyebrow?: string;
  title: string;
  description: string;
  img: string;
  blobPath: string;
  backgroundBlobPath?: string;
  reverse?: boolean;
  dotRef?: Ref<HTMLSpanElement>;
}) {
  return (
    <section
      className={`timeline-step mt-5 grid grid-cols-1 ${reverse ? "md:grid-cols-[1.5fr_1fr]" : "md:grid-cols-[1fr_1.5fr]"} space-between md:gap-10 items-center`}
    >
      <div className={`timeline-copy pl-12 md:pl-0 ${reverse ? "md:order-2" : ""}`}>
        {eyebrow && (
          <p className="small-label mb-5 uppercase tracking-[0.16em] text-icon">
            {eyebrow}
          </p>
        )}
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div
        className={`timeline-graphic min-w-0 mt-5 ${reverse ? "md:order-1" : ""}`}
      >
        <SvgBlobBg d={backgroundBlobPath}>
          <SvgBlobMask
            d={blobPath}
            viewBox="0 0 100 100"
            className="timeline-photo"
          >
            <img src={img} alt={title} />
          </SvgBlobMask>
          <span
            className={`timeline-dot step-${stepNumber} absolute left-0 top-1/2 z-20 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-solid border-primary bg-primary font-bold text-white ${
              reverse ? "md:left-auto md:right-0 md:translate-x-1/2" : ""
            }`}
            ref={dotRef}
            data-dot
            aria-hidden="true"
          >
            {stepNumber}
          </span>
        </SvgBlobBg>
      </div>
    </section>
  );
}
