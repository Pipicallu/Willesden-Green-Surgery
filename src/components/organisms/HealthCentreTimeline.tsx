import { createRef, useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TimelineStep, {
  type TimelineStepProps,
} from "@/components/molecules/TimelineStep";
import TimelineConnector from "@/components/molecules/TimelineConnector";
import { Button } from "@/components/atoms/button";
import HealthCentreFaq from "@/components/organisms/HealthCentreFaq";
import HealthCentreLocationMap from "@/components/molecules/HealthCentreLocationMap";
import HealthCentrePlans from "@/components/molecules/HealthCentrePlans";
import HealthCentreThanks from "@/components/organisms/HealthCentreThanks";
import HealthCentreOfferings from "@/components/organisms/HealthCentreOfferings";
import HealthCentreProgramme from "@/components/molecules/HealthCentreProgramme";
import HealthCentreTeamPhoto from "@/components/molecules/HealthCentreTeamPhoto";
import { projectEmailHref } from "@/lib/healthCentreFaqs";

const steps: TimelineStepProps[] = [
  {
    stepNumber: "01",
    eyebrow: "The opportunity",
    title: "First, we need\nroom to grow.",
    description:
      "Our surgery serves 15,000 people. Its clinical space can no longer meet the need.",
    alternateDescription:
      "That's where the disused Gladstone Centre comes in: a pre-war building in disrepair, located on Metropolitan Open Land. The proposal is to demolish the existing structures and create a modern health and community hub.",
    img: "/health-centre/willesden-green-plus-team.png",
    alternateImg: "/health-centre/gladstone-site.jpeg",
    imgAlt: "The Willesden Green Plus team outside their current surgery",
    alternateImgAlt: "The proposed Gladstone Centre site on Anson Road",
    imageClassName: " brightness-90",
    animationClassName: "animate-image",
  },
  {
    stepNumber: "02",
    eyebrow: "The vision",
    title: "More than a place\nto see your GP.",
    description:
      "We saw an opportunity to give the Gladstone Centre site a new purpose: a place where healthcare, wellbeing and community life could come together under one roof.",
    alternateDescription: <HealthCentreOfferings />,
    img: "/health-centre/proposed-hub.jpg",
    imgAlt:
      "Architectural visualisation of the proposed health and wellbeing hub",
    alternateImg: "/health-centre/padel-court.webp",
    alternateImgAlt: "Players with padel rackets on a court",
    animationClassName: "animate-image",
    reverse: true,
  },
  {
    stepNumber: "03",
    eyebrow: "The location",
    title: "Right here,\nby Gladstone Park.",
    description:
      "The setting is part of that vision. Beside Gladstone Park on Anson Road, the disused site could bring local care closer to green space and opportunities to be active.",
    slideInFromSides: true,
    graphic: <HealthCentreLocationMap className="-m-4 w-auto sm:-m-6" />,
  },
  {
    stepNumber: "04",
    eyebrow: "The plans",
    title: "Here’s how it\ncomes together.",
    description:
      "With that setting in mind, the plans show how clinical care, community spaces and outdoor life could come together across the site.",
    graphic: <HealthCentrePlans className="-m-4 w-auto sm:-m-6" />,
    reverse: true,
  },
  {
    stepNumber: "05",
    eyebrow: "The timeline",
    title: "A path from\nproposal to delivery.",
    description:
      "These plans have grown from a vision that began in 2023: a new home for Willesden Green Surgery where healthcare, wellbeing and community life could come together. Each milestone brings that idea closer to delivery.",
    alternateDescription:
      "Following that path, the aim is to make the vision a reality by 2028: a new home for local GP care, wellbeing services and community life. The proposed completion date depends on planning approval and the delivery programme.",
    wide: true,
    appearOnMobile: true,
    mobilePinDistance: 300,
    graphic: <HealthCentreProgramme />,
  },
  {
    stepNumber: "06",
    eyebrow: "Community engagement",
    title: "Shaped with\nlocal voices.",
    description:
      "Local voices are part of that journey. Patients and community organisations have been helping shape the space, bringing the needs of the people who will use the hub into the conversation.",
    img: "/health-centre/community-meeting.jpg",
    imgAlt:
      "Patients and local residents attending a meeting about the proposed hub",
    staggerReveal: true,
    reverse: true,
  },
  {
    stepNumber: "07",
    eyebrow: "Special thanks",
    title: "Moving forward\ntakes a shared effort.",
    description:
      "Alongside those local voices, colleagues at Brent Council and NHS North West London have helped turn the need for more clinical space into this proposal. We are grateful for their commitment to the future of the surgery and to better health and wellbeing services for our community.",
    alternateDescription: <HealthCentreThanks />,
    graphic: <HealthCentreTeamPhoto />,
  },
  {
    stepNumber: "08",
    eyebrow: "Your voice",
    title: "Your views belong\nin this story, too.",
    description:
      "Now we want to hear your part of the story. Whether you have a question, an idea or a concern, your perspective can help shape what comes next. Get in touch with the project team.",
    img: "/health-centre/gladstone-park.jpg",
    imgAlt: "A tree-lined path through Gladstone Park",
    slideInFromSides: true,
    reverse: true,
    children: (
      <Button
        href={projectEmailHref}
        size="lg"
        className="h-auto min-h-12 whitespace-normal px-6 py-3"
      >
        Email the project team
      </Button>
    ),
  },
  {
    id: "health-centre-questions",
    stepNumber: "09",
    eyebrow: "Your questions",
    title: "Let’s make things clear.",
    description:
      "To help you take part, the answers below explain the proposal and the steps ahead. If your question is not covered, the project team would like to hear from you.",
    children: <HealthCentreFaq />,
  },
];

export default function HealthCentreTimeline() {
  const dotRefs = useRef(steps.map(() => createRef<HTMLSpanElement>()));

  useEffect(() => {
    if (ScrollTrigger.normalizeScroll()) return;
    // Keep scrolling connectors and fixed dots in the same paint update.
    const normalizer = ScrollTrigger.normalizeScroll({ allowNestedScroll: true });
    return () => {
      if (ScrollTrigger.normalizeScroll() === normalizer) {
        ScrollTrigger.normalizeScroll(false);
      }
    };
  }, []);

  return (
    <div className="relative isolate w-full space-y-16" data-timeline>
      {steps.map((step, index) => (
        <TimelineStep
          key={step.stepNumber}
          {...step}
          dotRef={dotRefs.current[index]}
          connector={
            index < steps.length - 1 ? (
              <TimelineConnector
                fromRef={dotRefs.current[index]}
                toRef={dotRefs.current[index + 1]}
              />
            ) : undefined
          }
        />
      ))}
    </div>
  );
}
