import { useId, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";

export interface AccordionItem {
  editorAttributes?: Record<string, string | undefined>;
  id: string;
  title: string;
  body: ReactNode;
}

export interface AccordionSectionProps {
  editorAttributes?: Record<string, string | undefined>;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: AccordionItem[];
}

export default function AccordionSection({
  eyebrow,
  title,
  subtitle,
  items,
  editorAttributes,
}: AccordionSectionProps) {
  const sectionId = useId();
  const titleId = `${sectionId}-title`;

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

        <div className="border-t">
          {items.map((item) => (
            <details
              {...item.editorAttributes}
              key={item.id}
              name={`accordion-${sectionId}`}
              className="group border-b"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-xl [&::-webkit-details-marker]:hidden">
                <span>{item.title}</span>
                <Plus
                  className="size-5 shrink-0 text-icon group-open:hidden"
                  aria-hidden="true"
                />
                <Minus
                  className="hidden size-5 shrink-0 text-icon group-open:block"
                  aria-hidden="true"
                />
              </summary>
              <div className="pb-5 text-primary/80 [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
                {typeof item.body === "string" ? <p>{item.body}</p> : item.body}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
