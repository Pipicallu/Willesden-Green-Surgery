import { createRef, useRef } from "react";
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
      "Our vision is to bring healthcare, wellbeing and community life together, under one roof.",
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
    description: "The proposal would give a disused local site a new purpose.",
    slideInFromSides: true,
    graphic: <HealthCentreLocationMap className="-m-4 w-auto sm:-m-6" />,
  },
  {
    stepNumber: "04",
    eyebrow: "The plans",
    title: "Here’s how it\ncomes together.",
    description:
      "Explore how care, shared spaces and outdoor life could fit into the site.",
    graphic: <HealthCentrePlans className="-m-4 w-auto sm:-m-6" />,
    reverse: true,
  },
  {
    stepNumber: "05",
    eyebrow: "The timeline",
    title: "A path from\nproposal to delivery.",
    description:
      "The proposal sets out an indicative programme. Each next step depends on the process ahead.",
    wide: true,
    appearOnMobile: true,
    graphic: <HealthCentreProgramme />,
  },
  {
    stepNumber: "06",
    eyebrow: "Community engagement",
    title: "Shaped with\nlocal voices.",
    description:
      "Patients and community organisations have been helping shape the space.",
    img: "/health-centre/community-meeting.jpg",
    imgAlt:
      "Patients and local residents attending a meeting about the proposed hub",
    reverse: true,
  },
  {
    stepNumber: "07",
    eyebrow: "Special thanks",
    title: "Moving forward\ntakes a shared effort.",
    description:
      "Colleagues at Brent Council and NHS North West London have helped us turn the need for more clinical space into this proposal. We are grateful for their commitment to the future of the surgery and to better health and wellbeing services for our community.",
    alternateDescription: <HealthCentreThanks />,
    graphic: <HealthCentreTeamPhoto />,
  },
  {
    stepNumber: "08",
    eyebrow: "Your voice",
    title: "Your views belong\nin this story, too.",
    description:
      "Have a question, an idea or a concern? Contact the project team.",
    img: "/health-centre/gladstone-park.jpg",
    imgAlt: "A tree-lined path through Gladstone Park",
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
    description: "Start with the questions that matter to you.",
    children: <HealthCentreFaq />,
  },
];

export default function HealthCentreTimeline() {
  const dotRefs = useRef(steps.map(() => createRef<HTMLSpanElement>()));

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
