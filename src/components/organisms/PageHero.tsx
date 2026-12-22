import SvgBlobBg from "../atoms/SvgBlobBg";
import SvgBlobMask from "../atoms/SvgBlobMask";
import { SquareArrowUpRight } from "lucide-react";
import { useId } from "react";

export interface PageHeroProps {
  editorAttributes?: Record<string, string | undefined>;
  eyebrow?: string;
  title: string;
  tagline?: string;
  subtitle: string;
  image?: {
    src: string;
    description: string;
  };
  action?: {
    editorAttributes?: Record<string, string | undefined>;
    link: string;
    label: string;
  };
}

export default function PageHero({
  eyebrow,
  title,
  tagline,
  subtitle,
  image,
  action,
  editorAttributes,
}: PageHeroProps) {
  const titleId = useId();

  return (
    <section
      {...editorAttributes}
      className="hero-section px-6 pb-6 pt-10 sm:px-8 sm:pb-8 sm:pt-14"
      aria-labelledby={titleId}
    >
      <div
        className={`mx-auto grid max-w-6xl items-center gap-8 ${image ? "lg:grid-cols-[1fr_1.25fr]" : "grid-cols-1"} lg:gap-12`}
      >
        <div className="flex min-w-0 flex-col gap-4 text-center sm:gap-5 sm:text-left">
          {eyebrow && (
            <p className="small-label  uppercase tracking-[0.16em] text-icon">
              {eyebrow}
            </p>
          )}
          <h1
            id={titleId}
            className="text-4xl leading-[1.1] tracking-hero sm:text-5xl lg:text-6xl"
          >
            {title}
          </h1>
          {tagline && (
            <p className="text-icon text-lg leading-relaxed sm:text-xl">
              {tagline}
            </p>
          )}
          <p className="text-md leading-relaxed text-primary/80 sm:text-lg">
            {subtitle}
          </p>
          {action && (
            <a
              {...action.editorAttributes}
              href={action?.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-row gap-2 items-center border rounded-full bg-primary max-w-fit text-white mx-auto px-6 py-3 shadow-lg sm:mx-0  transition-all duration-200 hover:bg-primary/90 hover:scale-[1.04]"
            >
              {action?.label}
              <SquareArrowUpRight strokeWidth={1} />
            </a>
          )}
        </div>
        {image && (
          <figure className="min-w-0">
            <SvgBlobBg>
              <SvgBlobMask>
                <img
                  src={image?.src}
                  alt={image?.description}
                  width="1714"
                  height="878"
                  loading="eager"
                  fetchPriority="high"
                  className="object-fit"
                />
              </SvgBlobMask>
            </SvgBlobBg>
          </figure>
        )}
      </div>
    </section>
  );
}
