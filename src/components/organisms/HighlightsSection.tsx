import { useId, type ReactNode } from "react";
import { Check, Minus, Plus, type LucideIcon } from "lucide-react";

export interface HighlightItem {
  id: string;
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
  editorAttributes?: Record<string, string | undefined>;
}

export interface ComparisonImage {
  src: string;
  description: string;
  caption?: string;
}

export interface ImageComparison {
  title: string;
  firstImage: ComparisonImage;
  secondImage: ComparisonImage;
  editorAttributes?: Record<string, string | undefined>;
}

export interface HighlightsSectionProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body: ReactNode;
  highlights: HighlightItem[];
  comparison?: ImageComparison;
  editorAttributes?: Record<string, string | undefined>;
}

const bodyClasses = "text-primary/80 [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5";

export default function HighlightsSection({
  eyebrow,
  title,
  subtitle,
  body,
  highlights,
  comparison,
  editorAttributes,
}: HighlightsSectionProps) {
  const sectionId = useId();
  const titleId = `${sectionId}-title`;

  return (
    <section
      {...editorAttributes}
      className="rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-10 md:rounded-none"
      aria-labelledby={titleId}
    >
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0">
          <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
            {eyebrow && <p className="small-label uppercase tracking-[0.16em] text-icon">{eyebrow}</p>}
            <h2 id={titleId} className="text-section tracking-section">{title}</h2>
            {subtitle && <p className="text-primary/80">{subtitle}</p>}
          </div>
          <div className={bodyClasses}>
            {typeof body === "string" ? <p>{body}</p> : body}
          </div>
          {comparison && (
            <details
              {...comparison.editorAttributes}
              name={`comparison-${sectionId}`}
              className="group/comparison mt-6 rounded-xl bg-muted px-4"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <span>{comparison.title}</span>
                <Plus className="size-5 shrink-0 text-icon group-open/comparison:hidden" aria-hidden="true" />
                <Minus className="hidden size-5 shrink-0 text-icon group-open/comparison:block" aria-hidden="true" />
              </summary>
              <div className="grid gap-5 pb-5 sm:grid-cols-2">
                {[comparison.firstImage, comparison.secondImage].map((image, index) => (
                  <figure key={index} className="min-w-0">
                    <img
                      src={image.src}
                      alt={image.description}
                      width="640"
                      height="480"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full rounded-xl bg-card object-contain"
                    />
                    {image.caption && <figcaption className="mt-2 text-caption text-primary/80">{image.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </details>
          )}
        </div>
        <ul className="min-w-0 divide-y border-y">
          {highlights.map((highlight) => {
            const Icon = highlight.icon ?? Check;
            return (
              <li {...highlight.editorAttributes} key={highlight.id} className="flex items-start gap-4 py-5">
                <Icon className="mt-1 size-5 shrink-0 text-icon" strokeWidth={1.5} aria-hidden="true" />
                <div className="flex min-w-0 flex-col gap-2">
                  <h3 className="card-title">{highlight.title}</h3>
                  {highlight.description && (
                    <div className={bodyClasses}>
                      {typeof highlight.description === "string" ? <p>{highlight.description}</p> : highlight.description}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
