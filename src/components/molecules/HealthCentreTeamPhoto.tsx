import AppearOnScrollWrapper from "@/components/atoms/AppearOnScrollWrapper";
import SvgBlobBg from "@/components/atoms/SvgBlobBg";
import SvgBlobMask from "@/components/atoms/SvgBlobMask";

export default function HealthCentreTeamPhoto() {
  return (
    <SvgBlobBg>
      <AppearOnScrollWrapper className="relative z-20">
        <figure>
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
      </AppearOnScrollWrapper>
    </SvgBlobBg>
  );
}
