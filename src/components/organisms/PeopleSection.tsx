import { useId } from "react";
import { UserRound } from "lucide-react";

export interface PersonItem {
  id: string;
  name: string;
  role: string;
  organisation?: string;
  image?: { src: string; description: string };
  editorAttributes?: Record<string, string | undefined>;
}

export interface PeopleSectionProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  people: PersonItem[];
  editorAttributes?: Record<string, string | undefined>;
}

export default function PeopleSection({ eyebrow, title, subtitle, people, editorAttributes }: PeopleSectionProps) {
  const titleId = useId();

  return (
    <section {...editorAttributes} className="rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-10 md:rounded-none" aria-labelledby={titleId}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-3 text-center sm:text-left">
          {eyebrow && <p className="small-label uppercase tracking-[0.16em] text-icon">{eyebrow}</p>}
          <h2 id={titleId} className="text-section tracking-section">{title}</h2>
          {subtitle && <p className="text-primary/80">{subtitle}</p>}
        </div>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((person) => (
            <li key={person.id} {...person.editorAttributes} className="min-w-0 text-left">
              {person.image ? (
                <img
                  src={person.image.src}
                  alt={person.image.description}
                  width="600"
                  height="600"
                  loading="lazy"
                  decoding="async"
                  className="mb-4 aspect-square w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="mb-4 flex aspect-square items-center justify-center rounded-2xl bg-accent" aria-hidden="true">
                  <UserRound className="size-16 text-icon" strokeWidth={1} />
                </div>
              )}
              <h3 className="card-title [overflow-wrap:anywhere]">{person.name}</h3>
              <p className="mt-2 text-primary/80">{person.role}</p>
              {person.organisation && <p className="mt-2 text-subtle text-icon">{person.organisation}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
