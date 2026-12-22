import { useId, type ReactNode } from "react";
import { SquareArrowUpRight } from "lucide-react";

export interface TextImageSectionProps {
  editorAttributes?: Record<string, string | undefined>;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body: ReactNode;
  image?: { src: string; description: string; caption?: string; width?: number; height?: number };
  action?: {
    editorAttributes?: Record<string, string | undefined>;
    link: string;
    label: string;
  };
}

export default function TextImageSection({
  editorAttributes,
  eyebrow,
  title,
  subtitle,
  body,
  image,
  action,
}: TextImageSectionProps) {
  const titleId = useId();

  return (
    <section {...editorAttributes} className="rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-10 md:rounded-none" aria-labelledby={titleId}>
      <div className={`mx-auto grid max-w-6xl items-start gap-8 ${image ? "md:grid-cols-2" : "grid-cols-1"} lg:gap-12`}>
        <div className="min-w-0">
          <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
            {eyebrow && <p className="small-label uppercase tracking-[0.16em] text-icon">{eyebrow}</p>}
            <h2 id={titleId} className="text-section tracking-section">{title}</h2>
            {subtitle && <p className="text-primary/80">{subtitle}</p>}
          </div>
          <div className="text-left text-primary/80 [overflow-wrap:anywhere] [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-2 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5">
            {typeof body === "string" ? <p>{body}</p> : body}
          </div>
          {action && (
            <a
              {...action.editorAttributes}
              href={action.link}
              className="mt-6 inline-flex min-h-12 max-w-full items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 text-center font-semibold leading-snug text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{action.label}</span>
              <SquareArrowUpRight className="size-5 shrink-0" strokeWidth={1} aria-hidden="true" />
            </a>
          )}
        </div>
        {image && (
          <figure className="min-w-0">
            <img
              src={image.src}
              alt={image.description}
              width={image.width ?? 765}
              height={image.height ?? 393}
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-2xl"
            />
            {image.caption && <figcaption className="mt-3 text-left text-caption text-primary/80">{image.caption}</figcaption>}
          </figure>
        )}
      </div>
    </section>
  );
}
