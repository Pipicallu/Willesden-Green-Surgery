import { useId } from "react";
import {
  CirclePlay,
  FileText,
  Link as LinkIcon,
  SquareArrowUpRight,
} from "lucide-react";

export interface ResourceItem {
  editorAttributes?: Record<string, string | undefined>;
  id: string;
  title: string;
  description?: string;
  link: string;
  kind: "document" | "video" | "link";
}

export interface ResourcesSectionProps {
  editorAttributes?: Record<string, string | undefined>;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: ResourceItem[];
}

export default function ResourcesSection({
  eyebrow,
  title,
  subtitle,
  items,
  editorAttributes,
}: ResourcesSectionProps) {
  const titleId = useId();

  return (
    <section {...editorAttributes} className="rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-10 md:rounded-none" aria-labelledby={titleId}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
          {eyebrow && (
            <p className="small-label uppercase tracking-[0.16em] text-icon">
              {eyebrow}
            </p>
          )}
          <h2 id={titleId} className="text-section tracking-section">
            {title}
          </h2>
          {subtitle && <p className="text-primary/80">{subtitle}</p>}
        </div>

        <ul className="border-t">
          {items.map((item) => {
            const Icon =
              item.kind === "document"
                ? FileText
                : item.kind === "video"
                  ? CirclePlay
                  : LinkIcon;

            return (
              <li {...item.editorAttributes} key={item.id} className="border-b">
                <a
                  href={item.link}
                  className="flex min-h-16 items-center gap-4 py-5 text-left transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-6"
                >
                  <Icon
                    className="size-6 shrink-0 text-icon"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-lg font-semibold leading-snug [overflow-wrap:anywhere] sm:text-xl">
                      {item.title}
                    </span>
                    {item.description && (
                      <span className="text-subtle leading-relaxed text-primary/80">
                        {item.description}
                      </span>
                    )}
                  </span>
                  <SquareArrowUpRight
                    className="size-5 shrink-0 text-icon"
                    strokeWidth={1}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
