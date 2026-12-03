import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/atoms/button";
import {
  consultationUrl,
  factCheckUrl,
  healthCentreFaqs,
  projectEmailHref,
} from "@/lib/healthCentreFaqs";

export default function HealthCentreFaq() {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const search = query.trim().toLocaleLowerCase();
  const matches = healthCentreFaqs.filter(({ question, answer }) =>
    `${question} ${answer}`.toLocaleLowerCase().includes(search),
  );
  const visibleQuestions = search || showAll ? matches : matches.slice(0, 5);

  return (
    <div className="mt-8">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <label htmlFor={searchId} className="sr-only">Search questions</label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search questions"
          className="min-h-14 w-full rounded-xl border border-border bg-card px-4 text-base text-primary placeholder:text-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:max-w-sm"
        />
        <p role="status" aria-live="polite" className="shrink-0 text-sm text-primary/80 sm:text-base">
          {visibleQuestions.length} of {healthCentreFaqs.length} questions
        </p>
      </div>

      <div className="border-t border-border">
        {visibleQuestions.map(({ id, question, answer }) => (
          <details key={id} className="group border-b border-border">
            <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-4 py-6 text-lg font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl [&::-webkit-details-marker]:hidden">
              <span>{question}</span>
              <Plus aria-hidden="true" className="size-5 shrink-0 text-icon group-open:hidden" />
              <Minus aria-hidden="true" className="hidden size-5 shrink-0 text-icon group-open:block" />
            </summary>
            <div className="max-w-4xl pb-6 pr-4 text-primary/80 sm:pr-10">
              <p>{answer}</p>
            </div>
          </details>
        ))}
        {visibleQuestions.length === 0 && (
          <p className="py-8 text-primary/80">
            No questions match your search. Try another word or{" "}
            <a href={projectEmailHref} className="text-link underline underline-offset-4">
              email the project team
            </a>.
          </p>
        )}
      </div>

      {!search && healthCentreFaqs.length > 5 && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => setShowAll((current) => !current)}
          className="mt-6 h-auto min-h-12 whitespace-normal border-border px-6 py-3 text-primary"
        >
          {showAll ? "Show fewer questions" : `Show all ${healthCentreFaqs.length} questions`}
        </Button>
      )}

      <div className="mt-6 space-y-3">
        <p>
          <a href={factCheckUrl} className="text-link underline underline-offset-4 hover:text-foreground">
            Read the practice’s leaflet fact-check
          </a>
        </p>
        <p className="text-sm text-primary/70">
          Answers summarised from the{" "}
          <a href={consultationUrl} className="underline underline-offset-4 hover:text-foreground">
            practice’s consultation page
          </a>.
        </p>
      </div>
    </div>
  );
}
