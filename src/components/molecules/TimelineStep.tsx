import { useEffect, useId, useRef, type ReactNode, type Ref } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SvgBlobMask from "@/components/atoms/SvgBlobMask";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";
import { cn } from "@/lib/utils";

export type TimelineStepProps = {
  id?: string;
  stepNumber: string;
  eyebrow?: string;
  title: string;
  description: string;
  alternateDescription?: string;
  img?: string;
  imgAlt?: string;
  alternateImg?: string;
  alternateImgAlt?: string;
  alternateImgClassName?: string;
  imageClassName?: string;
  animationClassName?: string;
  imageFit?: "cover" | "contain";
  wide?: boolean;
  graphic?: ReactNode;
  blobPath?: string;
  backgroundBlobPath?: string;
  reverse?: boolean;
  dotRef?: Ref<HTMLSpanElement>;
  children?: ReactNode;
};

gsap.registerPlugin(ScrollTrigger);

export default function TimelineStep({
  id,
  stepNumber,
  eyebrow,
  title,
  description,
  alternateDescription,
  img,
  imgAlt,
  imageClassName,
  alternateImg,
  alternateImgAlt,
  alternateImgClassName,
  animationClassName,
  imageFit = "cover",
  wide = false,
  graphic,
  blobPath,
  backgroundBlobPath,
  reverse = false,
  dotRef,
  children,
}: TimelineStepProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const hasGraphic = Boolean(graphic || img);

  useEffect(() => {
    const image = sectionRef.current?.querySelector(".animate-image");
    const currentText = sectionRef.current?.querySelector(
      ".current-description",
    );

    const alternateText = sectionRef.current?.querySelector(
      ".alternate-description",
    );
    if (!image || !animationClassName) return;

    const context = gsap.context(() => {
      gsap.to([image, currentText, alternateText], {
        opacity: (index: number) => (index === 2 ? 1 : 0),
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 20%",
          end: "+=600",
          pin: true,
          pinType: "transform",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => context.revert();
  }, []);

  const dot = (
    <span
      className={`timeline-dot step-${stepNumber} absolute z-20 flex size-12 -translate-x-1/2 items-center justify-center rounded-full border-2 border-solid font-bold ${
        hasGraphic
          ? `left-0 top-1/2 -translate-y-1/2 border-primary bg-primary text-white ${reverse ? "md:left-auto md:right-0 md:translate-x-1/2" : ""}`
          : "left-4 top-0 border-icon bg-background text-icon"
      } `}
      ref={dotRef}
      data-dot
      aria-hidden="true"
    >
      {stepNumber}
    </span>
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={titleId}
      data-timeline-layout={
        wide ? "wide" : graphic ? "panel" : img ? "split" : "full"
      }
      className={`timeline-step relative mt-5 grid scroll-mt-32 grid-cols-1 items-center md:scroll-mt-48 ${hasGraphic && !wide ? `${reverse ? "md:grid-cols-[1.5fr_1fr]" : "md:grid-cols-[1fr_1.5fr]"} md:gap-10` : ""} ${animationClassName ? "z-20" : ""}`}
    >
      {!hasGraphic && dot}
      <div
        className={`timeline-copy relative z-20 min-w-0 pl-12 ${hasGraphic ? `md:pl-0 ${reverse ? "md:order-2" : ""}` : "md:pl-20"}`}
      >
        {eyebrow && (
          <p className="small-label mb-5 uppercase tracking-[0.16em] text-icon">
            {eyebrow}
          </p>
        )}
        <h2 id={titleId} className="whitespace-pre-line">
          {title}
        </h2>
        <div className="mt-4 grid">
          <p className="current-description col-start-1 row-start-1">
            {description}
          </p>

          <p className="alternate-description col-start-1 row-start-1 opacity-0">
            {alternateDescription}
          </p>
        </div>
        {children && <div className="mt-6">{children}</div>}
      </div>

      {hasGraphic && (
        <div
          className={`timeline-graphic min-w-0 mt-5 ${reverse ? "md:order-1" : ""}`}
        >
          {graphic ? (
            <div className="relative min-w-0 p-4 sm:p-6">
              <div className="relative min-w-0">
                {graphic}
                {dot}
              </div>
            </div>
          ) : (
            <SvgBlobBg d={backgroundBlobPath}>
              <AppearOnScrollWrapper className="relative z-20">
                <SvgBlobMask
                  d={blobPath}
                  viewBox="0 0 100 100"
                  className={`timeline-photo relative z-20 ${imageFit === "contain" ? "bg-card" : ""}`}
                >
                  <img
                    src={img}
                    alt={imgAlt ?? title.replace(/\s+/g, " ")}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "relative z-10",
                      imageFit === "contain" && "p-[14%]",
                      imageClassName,
                      animationClassName,
                    )}
                    style={{ objectFit: imageFit }}
                  />
                  {alternateImg && (
                    <img
                      src={alternateImg}
                      alt={alternateImgAlt ?? ""}
                      className={cn("absolute inset-0", alternateImgClassName)}
                      style={{ objectFit: imageFit }}
                    />
                  )}
                </SvgBlobMask>
              </AppearOnScrollWrapper>
              {dot}
            </SvgBlobBg>
          )}
        </div>
      )}
    </section>
  );
}
