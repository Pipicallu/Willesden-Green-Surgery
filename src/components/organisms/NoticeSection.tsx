import { useId, type ReactNode } from "react";
import { CircleAlert, Info } from "lucide-react";

export interface NoticeSectionProps {
  editorAttributes?: Record<string, string | undefined>;
  title?: string;
  body: ReactNode;
  status: "information" | "warning";
}

export default function NoticeSection({
  editorAttributes,
  title,
  body,
  status,
}: NoticeSectionProps) {
  const titleId = useId();
  const Icon = status === "warning" ? CircleAlert : Info;

  return (
    <section
      {...editorAttributes}
      className="rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-10 md:rounded-none"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : status === "warning" ? "Important information" : "Information"}
    >
      <div className={`mx-auto flex max-w-6xl flex-col items-stretch gap-5 rounded-2xl p-5 sm:flex-row sm:items-start sm:gap-6 sm:p-8 ${status === "warning" ? "bg-destructive/5" : "bg-accent"}`}>
        <div className="flex size-12 shrink-0 items-center justify-center self-center rounded-full bg-white/80 sm:self-start" aria-hidden="true">
          <Icon className={`size-6 ${status === "warning" ? "text-destructive" : "text-icon"}`} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          {title && <h2 id={titleId} className="mb-3 text-section tracking-section text-center [overflow-wrap:anywhere] sm:text-left">{title}</h2>}
          <div className="text-left text-primary/80 [overflow-wrap:anywhere] [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-2 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5">
            {typeof body === "string" ? <p>{body}</p> : body}
          </div>
        </div>
      </div>
    </section>
  );
}
