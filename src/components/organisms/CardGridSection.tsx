import { useId, type ReactNode } from "react";
import { SquareArrowUpRight, type LucideIcon } from "lucide-react";

export interface ActionCard {
  editorAttributes?: Record<string, string | undefined>;
  id: string;
  title: string;
  description: ReactNode;
  icon?: LucideIcon;
  action?: {
    editorAttributes?: Record<string, string | undefined>;
    link: string;
    label: string;
  };
}

export interface CardGridSectionProps {
  editorAttributes?: Record<string, string | undefined>;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  cards: ActionCard[];
}

export default function CardGridSection({
  eyebrow,
  title,
  subtitle,
  cards,
  editorAttributes,
}: CardGridSectionProps) {
  const titleId = useId();

  return (
    <section
      {...editorAttributes}
      className="rounded-xl bg-accent px-6 py-8 sm:px-8 sm:py-10 md:rounded-none"
      aria-labelledby={title ? titleId : undefined}
    >
      <div className="mx-auto max-w-6xl">
        {(eyebrow || title || subtitle) && (
          <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
            {eyebrow && (
              <p className="small-label uppercase tracking-[0.16em] text-icon">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 id={titleId} className="text-section tracking-section">
                {title}
              </h2>
            )}
            {subtitle && <p className="text-primary/80">{subtitle}</p>}
          </div>
        )}

        <div
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${cards.length === 3 ? "lg:grid-cols-3" : ""}`}
        >
          {cards.map((card) => (
            <article
              {...card.editorAttributes}
              key={card.id}
              className="flex min-w-0 flex-col items-start gap-5 rounded-2xl border bg-card p-6 text-left shadow-sm sm:p-8"
            >
              {card.icon && (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-icon-background">
                  <card.icon
                    className="size-7 text-icon"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
              )}
              <h3 className="card-title">{card.title}</h3>
              <div className="text-primary/80 [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
                {typeof card.description === "string" ? (
                  <p>{card.description}</p>
                ) : (
                  card.description
                )}
              </div>
              {card.action && (
                <a
                  {...card.action.editorAttributes}
                  href={card.action.link}
                  className="mt-auto inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 font-semibold leading-snug text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:w-fit"
                >
                  <span>{card.action.label}</span>
                  <SquareArrowUpRight
                    className="size-5 shrink-0"
                    strokeWidth={1}
                    aria-hidden="true"
                  />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
