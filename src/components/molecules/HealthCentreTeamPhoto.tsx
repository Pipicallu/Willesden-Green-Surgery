import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
import SvgBlobMask from "@/components/atoms/SvgBlobMask";

export default function HealthCentreTeamPhoto() {
  return (
    <SvgBlobBg>
      <AppearOnScrollWrapper className="relative z-20">
        <div className="grid">
          <figure className="animate-image pointer-events-none relative z-10 col-start-1 row-start-1">
            <SvgBlobMask className="w-full">
              <img
                src="/team-image.png"
                alt="The Willesden Green Surgery team waving outside the practice"
                width={765}
                height={393}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </SvgBlobMask>
            <figcaption className="mt-3 w-fit max-w-full text-primary/80">
              The Willesden Green Surgery team
            </figcaption>
          </figure>
          <figure className="alternate-image invisible col-start-1 row-start-1 opacity-0">
            <SvgBlobMask className="aspect-[765/393] w-full">
              <div className="grid size-full grid-cols-2">
                <img
                  src="/health-centre/brent-civic-centre.jpg"
                  alt="Brent Civic Centre and Wembley Library"
                  width={1280}
                  height={848}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
                <div className="flex min-w-0 flex-col items-center justify-center gap-3 bg-card p-4 pr-8 sm:p-6 sm:pr-16">
                  <img
                    src="/health-centre/nhs-north-west-london-logo.png"
                    alt="NHS North West London"
                    width={2100}
                    height={646}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full"
                  />
                  <p className="text-center text-xs font-semibold sm:text-sm">
                    Integrated Care Board
                  </p>
                </div>
              </div>
            </SvgBlobMask>
            <figcaption className="mt-3 w-fit max-w-full text-primary/80">
              Brent Council and NHS North West London ICB
              <small className="mt-1 block text-xs leading-normal">
                Photo: {" "}
                <a
                  href="https://commons.wikimedia.org/wiki/File:Brent_Civic_Centre_and_Wembley_Library.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  xiquinhosilva
                </a>
                {" · "}
                <a
                  href="https://creativecommons.org/licenses/by/2.0/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  CC BY 2.0
                </a>
                {" (cropped)"}
              </small>
            </figcaption>
          </figure>
        </div>
      </AppearOnScrollWrapper>
    </SvgBlobBg>
  );
}
