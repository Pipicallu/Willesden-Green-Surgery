import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import { ChevronDown, ChevronUp } from "lucide-react";
import ServiceDetails from "@/components/molecules/ServiceDetails";
import { services } from "@/data/services";

gsap.registerPlugin(useGSAP);
gsap.registerPlugin(ScrollTrigger);

const SERVICE_INTERVAL_SECONDS = 3;
const SLIDE_DURATION_SECONDS = 0.375;
const slides = [...services, services[0]];
const detailsContainerId = "service-details-container";

export default function SpecialistsSection() {
  const [selectedServiceId, setSelectedServiceId] = useState(services[0].id);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [isRotating, setIsRotating] = useState(true);
  const titleTrackRef = useRef<HTMLDivElement>(null);
  const selectedService =
    services.find((service) => service.id === selectedServiceId) ?? services[0];
  const selectedTriggerId = `services-${selectedService.id}`;
  const selectedIndex = services.findIndex(
    (service) => service.id === selectedService.id,
  );

  function stopRotation(id: string) {
    setIsRotating(false);
    setSelectedServiceId(id);
  }

  useEffect(() => {
    function selectFromHash() {
      const id = window.location.hash.replace(/^#services-/, "");
      if (services.some((service) => service.id === id)) {
        stopRotation(id);
        setDetailsOpen(true);
      }
    }

    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  useGSAP(
    () => {
      const titleViewport = titleTrackRef.current?.parentElement;
      if (!isRotating || !titleViewport) return;

      const media = gsap.matchMedia();
      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reducedMotion: "(prefers-reduced-motion: reduce)",
        },
        ({ conditions }) => {
          setSelectedServiceId(services[0].id);
          gsap.set(titleTrackRef.current, { y: 0, yPercent: 0 });
          if (conditions?.reducedMotion) return;

          const timeline = gsap.timeline({
            repeat: -1,
            paused: true,
            scrollTrigger: {
              trigger: titleViewport,
              start: "top bottom",
              end: "bottom top",
              toggleActions: "play pause resume pause",
            },
          });
          services.forEach((_, index) => {
            timeline.to(titleTrackRef.current, {
              yPercent: (-(index + 1) / slides.length) * 100,
              delay: SERVICE_INTERVAL_SECONDS - SLIDE_DURATION_SECONDS,
              duration: SLIDE_DURATION_SECONDS,
              ease: "power1.inOut",
              onComplete: () =>
                setSelectedServiceId(
                  services[(index + 1) % services.length].id,
                ),
            });
          });
          timeline.set(titleTrackRef.current, { yPercent: 0 });

          const observer = new ResizeObserver(() => {
            const trigger = timeline.scrollTrigger;
            trigger?.refresh();
            timeline.paused(!trigger?.isActive);
          });
          observer.observe(titleViewport);
          return () => observer.disconnect();
        },
      );

      return () => media.revert();
    },
    { dependencies: [isRotating], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (!isRotating) {
        gsap.set(titleTrackRef.current, {
          y: 0,
          yPercent: (-selectedIndex / slides.length) * 100,
        });
      }
    },
    { dependencies: [isRotating, selectedIndex], revertOnUpdate: true },
  );

  function selectService(id: string) {
    stopRotation(id);
    setDetailsOpen(true);
    window.history.replaceState(null, "", `#services-${id}`);
  }

  function closeDetails() {
    setDetailsOpen(false);
    document.getElementById(selectedTriggerId)?.focus({ preventScroll: true });
  }

  return (
    <section
      id="services"
      className="mx-auto w-full max-w-6xl rounded-2xl bg-muted px-4 py-6 text-left sm:py-6 md:p-6 lg:p-8"
      aria-labelledby="services-title"
    >
      <div className="font-serif text-2xl font-normal tracking-section leading-[1.1] md:text-section">
        <div className="min-w-0 text-center sm:text-left">
          <h2
            id="services-title"
            className="text-2xl leading-[1.1] text-section md:text-5xl lg:mb-4"
          >
            Do you need
          </h2>
          <div className="text-section leading-[1.2] text-[var(--deep-teal)] [--service-row-height:2.8em] sm:[--service-row-height:1.6em] md:text-5xl md:leading-[1.2] items-center md:items-start">
            <div className="relative overflow-hidden sm:h-[var(--service-row-height)]">
              {/* Inherit the title's typography so the mobile viewport fits its text. */}
              <div
                aria-hidden="true"
                className="invisible py-[0.2em] [overflow-wrap:anywhere] sm:hidden"
              >
                {selectedService.title}
              </div>
              <div
                ref={titleTrackRef}
                aria-hidden="true"
                data-service-track="titles"
                className="absolute inset-x-0 top-0 sm:static"
              >
                {slides.map((service, index) => (
                  <div
                    key={`${service.id}-${index}`}
                    className="flex h-[var(--service-row-height)] py-[0.2em] justify-center md:justify-start"
                  >
                    <a
                      href={service.href}
                      tabIndex={-1}
                      className="block w-fit max-w-full cursor-pointer [overflow-wrap:anywhere]"
                      onClick={(event) => {
                        event.preventDefault();
                        selectService(service.id);
                      }}
                    >
                      {service.title}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2 flex flex-col items-center sm:items-start justify-between gap-4 sm:mt-6 sm:flex-row sm:items-center">
        <p className="max-w-xl self-center text-center text-base leading-relaxed text-muted-foreground sm:self-auto sm:text-left">
          Select from our specialist NHS In-House Services below to view more
          information about each service.
        </p>
        <button
          type="button"
          className="flex flex-row bg-primary items-center rounded-full text-white text-caption px-3 py-2 gap-3 "
          aria-expanded={detailsOpen}
          aria-controls={detailsContainerId}
          onClick={() => setDetailsOpen((open) => !open)}
        >
          {detailsOpen ? "Hide service details" : "View service details"}
          {detailsOpen ? (
            <ChevronUp className="size-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      <nav
        aria-label="Our in-house services"
        className="mt-6 border-t border-primary/10 pt-4"
      >
        <ul className="grid grid-cols-3 gap-2 md:flex md:flex-wrap justify-center md:justify-start">
          {services.map((service) => {
            const isSelected = selectedService.id === service.id;

            return (
              <li key={service.id}>
                <button
                  id={`services-${service.id}`}
                  type="button"
                  aria-pressed={isSelected}
                  aria-expanded={detailsOpen && isSelected}
                  aria-controls={detailsContainerId}
                  onClick={() => selectService(service.id)}
                  className={`h-auto w-full h-full max-w-full text-center md:text-left scroll-mt-40 whitespace-normal  leading-[1.1] rounded-full px-3 py-2 text-sm ${
                    isSelected
                      ? "bg-primary text-white"
                      : "bg-card text-[var(--deep-teal)] hover:bg-accent"
                  }`}
                >
                  {service.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div
        id={detailsContainerId}
        hidden={!detailsOpen}
        onFocusCapture={() => stopRotation(selectedService.id)}
      >
        {detailsOpen && (
          <ServiceDetails
            key={selectedService.id}
            service={selectedService}
            onClose={closeDetails}
            triggerId={selectedTriggerId}
          />
        )}
      </div>
    </section>
  );
}
