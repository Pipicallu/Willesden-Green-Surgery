import { BusFront } from "lucide-react";
import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";

// Coordinates from the proposed-site map linked on the practice’s consultation page.
const siteCoordinates = "51.5550487,-0.2288325";
const mapQuery = encodeURIComponent(siteCoordinates);

export default function HealthCentreLocationMap() {
  return (
    <SvgBlobBg className="max-w-md" backgroundClassName="origin-center scale-150">
      <figure className="w-full min-w-0">
        <AppearOnScrollWrapper className="relative z-20">
          <div className="relative h-52 w-full overflow-hidden rounded-lg bg-icon-background sm:h-64">
            <iframe
              title="Map of Gladstone Park and the proposed hub at 162 Anson Road"
              src={`https://maps.google.com/maps?q=${mapQuery}&z=17&iwloc=A&output=embed`}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </AppearOnScrollWrapper>
        <figcaption className="relative z-20 mt-4 space-y-2">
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
    </SvgBlobBg>
  );
}
