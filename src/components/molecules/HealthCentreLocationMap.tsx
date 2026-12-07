import { BusFront } from "lucide-react";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
import SvgBlobMask from "@/components/atoms/SvgBlobMask";

// Coordinates from the proposed-site map linked on the practice’s consultation page.
const siteCoordinates = "51.5550487,-0.2288325";
const mapQuery = encodeURIComponent(siteCoordinates);

export default function HealthCentreLocationMap({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <SvgBlobBg backgroundClassName="timeline-slide-in">
        <div className="timeline-slide-in relative z-20">
          <SvgBlobMask className="timeline-photo">
            <img
              src="/health-centre/Teal-park-226-bus.png"
              alt="Illustration of the 226 bus beside a park, with trees and a bench"
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
              className="block size-full object-cover"
            />
          </SvgBlobMask>
        </div>
      </SvgBlobBg>
      <figcaption className="timeline-slide-in relative z-20 mx-auto w-fit max-w-full space-y-2 px-8 sm:px-12">
        <p className="flex items-center gap-2 font-semibold text-icon">
          <BusFront aria-hidden="true" className="size-5 shrink-0" />
          On the 226 bus route
        </p>
        <p className="text-primary/80">162 Anson Road, London, NW2 6BH</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-link underline underline-offset-4 hover:text-foreground"
        >
          Open location in Google Maps
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
