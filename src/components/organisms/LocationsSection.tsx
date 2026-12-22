import { useId } from "react";

export interface LocationItem {
  id: string;
  name: string;
  address: string;
  mapLink: string;
  editorAttributes?: Record<string, string | undefined>;
}

export interface LocationsSectionProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  locations: LocationItem[];
  editorAttributes?: Record<string, string | undefined>;
}

export default function LocationsSection({ eyebrow, title, subtitle, locations, editorAttributes }: LocationsSectionProps) {
  const titleId = useId();
  const hasTitle = Boolean(title?.trim());

  return (
    <section {...editorAttributes} className="rounded-xl bg-accent px-6 py-8 sm:px-8 sm:py-10 md:rounded-none" aria-labelledby={hasTitle ? titleId : undefined} aria-label={hasTitle ? undefined : "Locations"}>
      <div className={`mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 lg:gap-0 ${hasTitle ? (locations.length === 1 ? "lg:grid-cols-2" : "lg:grid-cols-[1fr_2fr]") : ""}`}>
        {hasTitle && (
          <div className="flex min-w-0 flex-col gap-3 text-center sm:text-left lg:pr-10">
            {eyebrow && <p className="small-label uppercase tracking-[0.16em] text-icon">{eyebrow}</p>}
            <h2 id={titleId} className="text-section tracking-section">{title}</h2>
            {subtitle && <p className="text-primary/80">{subtitle}</p>}
          </div>
        )}
        <ul className={`grid min-w-0 grid-cols-1 gap-8 lg:gap-x-0 ${locations.length === 1 ? "lg:grid-cols-1" : "lg:grid-cols-2"}`}>
          {locations.map((location) => (
            <li key={location.id} {...location.editorAttributes} className={`flex min-w-0 flex-col items-start gap-4 border-t border-primary/20 pt-6 text-left lg:h-full lg:border-l lg:border-t-0 lg:border-primary lg:px-10 lg:pt-0 lg:last:pr-0 ${hasTitle ? "" : "lg:[&:nth-child(odd)]:border-l-0 lg:[&:nth-child(odd)]:pl-0"}`}>
              <h3 className="text-2xl leading-tight tracking-subsection [overflow-wrap:anywhere]">{location.name}</h3>
              <address className="whitespace-pre-line text-primary/80 not-italic [overflow-wrap:anywhere]">{location.address}</address>
              <a
                href={location.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View location: ${location.name} in Google Maps`}
                className="mt-auto inline-flex min-h-12 max-w-full items-center text-icon underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                View location
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
