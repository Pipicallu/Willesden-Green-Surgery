import { useId, type ReactNode } from "react";
import { FileText, Minus, Plus, SquareArrowUpRight } from "lucide-react";

export interface ReferralContact {
  id: string;
  label: string;
  value: string;
  kind: "email" | "phone";
  link: string;
  editorAttributes?: Record<string, string | undefined>;
}

export interface ReferralSectionProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: ReactNode;
  eligibilityTitle?: string;
  eligibility?: ReactNode;
  resourceTitle: string;
  resourceDescription?: string;
  action?: { label: string; link: string; editorAttributes?: Record<string, string | undefined> };
  contacts?: ReferralContact[];
  editorAttributes?: Record<string, string | undefined>;
}

export default function ReferralSection({ eyebrow, title, subtitle, body, eligibilityTitle = "Before requesting a referral", eligibility, resourceTitle, resourceDescription, action, contacts = [], editorAttributes }: ReferralSectionProps) {
  const titleId = useId();

  return (
    <section {...editorAttributes} className="rounded-xl bg-primary px-6 py-8 text-white sm:px-8 sm:py-10 md:rounded-none" aria-labelledby={titleId}>
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="min-w-0">
          <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
            {eyebrow && <p className="small-label uppercase tracking-[0.16em] text-accent">{eyebrow}</p>}
            <h2 id={titleId} className="text-section tracking-section">{title}</h2>
            {subtitle && <p className="text-white/90">{subtitle}</p>}
          </div>
          {body && (
            <div className="text-left text-white/90 [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-white [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
              {typeof body === "string" ? <p>{body}</p> : body}
            </div>
          )}
          {eligibility && (
            <details className="group mt-6 border-b border-white/30 text-left">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                <span>{eligibilityTitle || "Before requesting a referral"}</span>
                <Plus className="size-5 shrink-0 text-accent group-open:hidden" aria-hidden="true" />
                <Minus className="hidden size-5 shrink-0 text-accent group-open:block" aria-hidden="true" />
              </summary>
              <div className="pb-5 text-white/90 [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-white [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
                {typeof eligibility === "string" ? <p>{eligibility}</p> : eligibility}
              </div>
            </details>
          )}
        </div>
        <article className="flex min-w-0 flex-col items-start gap-4 rounded-2xl border bg-card p-6 text-left text-primary shadow-sm">
          <FileText className="size-7 text-icon" strokeWidth={1.5} aria-hidden="true" />
          <h3 className="card-title">{resourceTitle}</h3>
          {resourceDescription && <p className="text-primary/80">{resourceDescription}</p>}
          {action && (
            <a
              {...action.editorAttributes}
              href={action.link}
              className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 font-semibold leading-snug text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:w-fit"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{action.label}</span>
              <SquareArrowUpRight className="size-5 shrink-0" strokeWidth={1} aria-hidden="true" />
            </a>
          )}
          {contacts.length > 0 && (
            <dl className="mt-2 w-full space-y-4 border-t pt-5">
              {contacts.map((contact) => (
                <div key={contact.id} {...contact.editorAttributes} className="min-w-0">
                  <dt className="small-label mb-1 uppercase tracking-wide text-primary/80">{contact.label}</dt>
                  <dd><a href={contact.link} className="text-link underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">{contact.value}</a></dd>
                </div>
              ))}
            </dl>
          )}
        </article>
      </div>
    </section>
  );
}
