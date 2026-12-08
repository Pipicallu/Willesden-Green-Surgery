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
  alternateDescription?: ReactNode;
  img?: string;
  imgAlt?: string;
  alternateImg?: string;
  alternateImgAlt?: string;
  alternateImgClassName?: string;
  imageClassName?: string;
  animationClassName?: string;
  slideInFromSides?: boolean;
  staggerReveal?: boolean;
  appearOnMobile?: boolean;
  mobilePinDistance?: number;
  imageFit?: "cover" | "contain";
  wide?: boolean;
  graphic?: ReactNode;
  blobPath?: string;
  backgroundBlobPath?: string;
  reverse?: boolean;
  dotRef?: Ref<HTMLSpanElement>;
  connector?: ReactNode;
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
  slideInFromSides = false,
  staggerReveal = false,
  appearOnMobile = false,
  mobilePinDistance = 600,
  imageFit = "cover",
  wide = false,
  graphic,
  blobPath,
  backgroundBlobPath,
  reverse = false,
  dotRef,
  connector,
  children,
}: TimelineStepProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const hasGraphic = Boolean(graphic || img);
  const hasAlternateDescription = Boolean(alternateDescription);
  const CopyWrapper = appearOnMobile ? AppearOnScrollWrapper : "div";

  useEffect(() => {
    if (
      (!slideInFromSides && !staggerReveal) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const context = gsap.context(() => {
      if (staggerReveal) {
        gsap.matchMedia().add("(min-width: 768px) and (hover: hover) and (pointer: fine)", () => {
          gsap.timeline({
            defaults: { duration: 0.5, ease: "power2.out" },
            scrollTrigger: {
              trigger: sectionRef.current?.querySelector(".timeline-photo"),
              start: "top 60%",
              once: true,
            },
          })
            .fromTo(".timeline-photo", { autoAlpha: 0 }, { autoAlpha: 1 }, 0)
            .fromTo(
              ".timeline-copy > .small-label, .timeline-copy > h2",
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0 },
              0.15,
            )
            .fromTo(
              ".current-description",
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0 },
              0.3,
            );
        });
        return;
      }

      const direction = reverse ? -1 : 1;
      const entrance = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          end: "top 25%",
          scrub: 0.3,
        },
      });

      entrance.fromTo(
        ".timeline-copy",
        { x: -80 * direction, opacity: 0 },
        { x: 0, opacity: 1 },
        0,
      );
      // Move the visual layers together without moving the dot or connector.
      entrance.fromTo(
        ".timeline-graphic .timeline-slide-in",
        { x: 80 * direction, opacity: 0 },
        { x: 0, opacity: 1 },
        0,
      );
    }, sectionRef);

    return () => context.revert();
  }, [slideInFromSides, staggerReveal, reverse]);

  useEffect(() => {
    const image = sectionRef.current?.querySelector(".animate-image");
    const alternateImage = sectionRef.current?.querySelector(".alternate-image");
    const currentText = sectionRef.current?.querySelector(
      ".current-description",
    );

    const alternateText = sectionRef.current?.querySelector(
      ".alternate-description",
    );
    if (!currentText || !alternateText || !hasAlternateDescription) return;

    const context = gsap.context(() => {
      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 20%",
          end: () => `+=${window.innerWidth < 768 ? mobilePinDistance : 600}`,
          pin: true,
          pinType: "fixed",
          scrub: 0.3,
        },
      });

      // Each description gets half the scroll; an optional image crossfades throughout.
      if (image) story.to(image, { opacity: 0, duration: 1 }, 0);
      if (alternateImage) story.to(alternateImage, { autoAlpha: 1, duration: 1 }, 0);
      story.to(currentText, { opacity: 0, y: -24, duration: 0.5 }, 0);
      story.fromTo(
        alternateText,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.5 },
        0.5,
      );
    }, sectionRef);

    return () => context.revert();
  }, [hasAlternateDescription, animationClassName, mobilePinDistance]);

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
      className={`timeline-step relative mt-5 grid scroll-mt-32 grid-cols-1 items-center md:scroll-mt-48 ${hasGraphic && !wide ? `${reverse ? "md:grid-cols-[1.5fr_1fr]" : "md:grid-cols-[1fr_1.5fr]"} md:gap-10` : ""} ${animationClassName || hasAlternateDescription ? "z-20" : ""}`}
    >
      {connector}
      {!hasGraphic && dot}
      <CopyWrapper
        className={cn(
          `timeline-copy relative z-20 min-w-0 pl-12 ${hasGraphic ? `md:pl-0 ${reverse ? "md:order-2" : ""}` : "md:pl-20"}`,
          appearOnMobile && "transform-none! md:opacity-100!",
        )}
      >
        {eyebrow && (
          <p className="small-label mb-5 uppercase tracking-[0.16em] text-icon">
            {eyebrow}
          </p>
        )}
        <h2 id={titleId} className="whitespace-pre-line">
          {title}
        </h2>
        <div className="mt-4 grid overflow-hidden">
          <p className="current-description col-start-1 row-start-1">
            {description}
          </p>

          <div className="alternate-description col-start-1 row-start-1 opacity-0">
            {alternateDescription}
          </div>
        </div>
        {children && <div className="mt-6">{children}</div>}
      </CopyWrapper>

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
            <SvgBlobBg
              d={backgroundBlobPath}
              backgroundClassName={slideInFromSides ? "timeline-slide-in" : undefined}
            >
              <AppearOnScrollWrapper
                className="relative z-20"
                animateSelf={!slideInFromSides && !staggerReveal}
              >
                <SvgBlobMask
                  d={blobPath}
                  viewBox="0 0 100 100"
                  className={`timeline-photo relative z-20 ${slideInFromSides ? "timeline-slide-in" : ""} ${imageFit === "contain" ? "bg-card" : ""}`}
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
