import { useEffect, useRef } from "react";
import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";

export default function HealthCentreProgramme() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const media = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    let observer: IntersectionObserver | undefined;

    const update = () => {
      observer?.disconnect();
      video.pause();
      if (!media.matches) {
        video.removeAttribute("src");
        video.load();
        return;
      }

      video.src = "/health-centre/WGS-hub-animated-timeline.mp4";
      video.load();
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5 && !video.ended) {
          void video.play().catch(() => { video.controls = true; });
        } else {
          video.pause();
        }
      }, { threshold: 0.5 });
      observer.observe(video);
    };

    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      observer?.disconnect();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, []);

  return (
    <AppearOnScrollWrapper className="relative z-20 min-w-0 pl-8 transform-none! md:pl-0 md:opacity-100!">
      <video
        ref={videoRef}
        width={1920}
        height={720}
        muted
        playsInline
        preload="auto"
        aria-label="Indicative project timeline"
        className="relative z-20 hidden w-full rounded-lg object-contain md:motion-safe:block"
      />
      <a
        href="/health-centre/WGS-hub-project-timeline.png"
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-20 mt-4 inline-block text-link underline underline-offset-4 hover:text-foreground"
      >
        View the full project timeline
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </AppearOnScrollWrapper>
  );
}
