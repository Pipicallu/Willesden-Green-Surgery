import { useId, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CalendarDays, Mail, MessagesSquare } from "lucide-react";
import ppg from "@/data/ppg.json";
import { formatPpgMeeting } from "@/lib/ppg-meeting";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface PpgSectionProps {
  nextMeeting?: string;
  editorAttributes?: Record<string, string | undefined>;
}

export default function PpgSection({
  nextMeeting,
  editorAttributes,
}: PpgSectionProps) {
  const titleId = useId();
  const committeeId = useId();
  const committeeRef = useRef<HTMLUListElement>(null);
  const meeting = formatPpgMeeting(nextMeeting);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("li", {
          x: 48,
          opacity: 0,
          duration: 1.1,
          stagger: 0.2,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: committeeRef.current,
            start: "top 85%",
            once: true,
          },
        });
      });
      return () => media.revert();
    },
    { scope: committeeRef },
  );

  return (
    <section
      {...editorAttributes}
      id="ppg"
      aria-labelledby={titleId}
      className="pb-10 lg:pb-15"
    >
      <div className="grid w-full items-start gap-8 overflow-x-clip rounded-lg bg-accent shadow-md p-6 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
        <div className="min-w-0">
          <div className="space-y-4 text-center sm:text-left">
            <h2 id={titleId} className="text-section tracking-section">
              Join the PPG
            </h2>
            <p className="text-primary/80">
              Be the change you want to see in the world. Help us, serve you and
              the community better.
            </p>
          </div>
          <div className="mt-6 flex items-start gap-4 rounded-lg bg-card p-5 sm:p-6">
            <CalendarDays
              className="mt-1 size-7 shrink-0 text-icon"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-semibold">Our next PPG meeting</p>
              <p className="mt-1 text-primary/80">
                {meeting.dateTime ? (
                  <time dateTime={meeting.dateTime}>{meeting.label}</time>
                ) : (
                  meeting.label
                )}
              </p>
            </div>
          </div>
          <a
            href="/ppg"
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 font-semibold leading-snug text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:w-fit"
          >
            <span>Attend the next PPG meeting</span>
            <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <div className="min-w-0" aria-labelledby={committeeId}>
          <div className="flex items-start gap-3">
            <MessagesSquare
              className="mt-1 size-7 shrink-0 text-icon"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h3
              id={committeeId}
              className="text-subsection tracking-subsection"
            >
              Meet your PPG committee
            </h3>
          </div>
          <ul ref={committeeRef} className="mt-6 space-y-4">
            {ppg.members.map((member) => (
              <li
                key={member.name}
                className="flex items-center gap-4 rounded-lg bg-card p-4"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-icon sm:size-14 sm:text-lg"
                >
                  {member.name
                    .split(/\s+/)
                    .map((part) => part[0])
                    .join("")}
                </span>
                <div className="min-w-0">
                  <p className="card-title">{member.name}</p>
                  <p className="mt-1 text-subtle text-icon">{member.role}</p>
                </div>
              </li>
            ))}
          </ul>
          <a
            href={`mailto:${ppg.email}`}
            className="mt-6 inline-flex min-h-11 max-w-full items-start gap-3 rounded-sm py-2 font-semibold text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <Mail
              className="mt-1 size-6 shrink-0 text-icon"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {ppg.email}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
