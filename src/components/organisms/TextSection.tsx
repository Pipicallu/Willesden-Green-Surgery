import { useId, type ReactNode } from "react";

export interface TextSectionProps {
  editorAttributes?: Record<string, string | undefined>;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body: ReactNode;
}

export default function TextSection({
  editorAttributes,
  eyebrow,
  title,
  subtitle,
  body,
}: TextSectionProps) {
  const titleId = useId();

  return (
    <section {...editorAttributes} className="rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-10 md:rounded-none" aria-labelledby={titleId}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
          {eyebrow && <p className="small-label uppercase tracking-[0.16em] text-icon">{eyebrow}</p>}
          <h2 id={titleId} className="text-section tracking-section">{title}</h2>
          {subtitle && <p className="text-primary/80">{subtitle}</p>}
        </div>
        <div className="text-left text-primary/80 [overflow-wrap:anywhere] [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-2 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5">
          {typeof body === "string" ? <p>{body}</p> : body}
        </div>
      </div>
    </section>
  );
}
