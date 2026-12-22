import type { ActionCard } from "@/components/organisms/CardGridSection";
import type { AccordionItem } from "@/components/organisms/AccordionSection";
import type { ResourceItem } from "@/components/organisms/ResourcesSection";
import { Laptop, UserRound } from "lucide-react";

// Illustrative content. Replace example.com destinations during CMS integration.
export const registrationCards: ActionCard[] = [
  {
    id: "online-registration",
    title: "Register online",
    description: "Complete the registration form at a time that suits you.",
    icon: Laptop,
    action: {
      label: "Start registration",
      link: "https://example.com/register",
    },
  },
  {
    id: "paper-registration",
    title: "Register in person",
    description:
      "Prefer a paper form? Contact reception for help getting started.",
    icon: UserRound,
    action: {
      label: "View registration form",
      link: "https://example.com/registration.pdf",
    },
  },
];

export const registrationQuestions: AccordionItem[] = [
  {
    id: "information-needed",
    title: "What information will I need?",
    body: (
      <>
        <p>
          The registration form explains the information needed. Contact reception
          if you would like support completing it.
        </p>
        <p>
          You can also read the{" "}
          <a href="https://www.nhs.uk/nhs-services/gps/how-to-register-with-a-gp-surgery/">
            NHS guide to GP registration
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "help-with-form",
    title: "Can I get help with the form?",
    body: "Contact reception to discuss the support available.",
  },
  {
    id: "next-steps",
    title: "What happens after I register?",
    body: "The practice will explain the next steps after reviewing your registration.",
  },
];

export const registrationResources: ResourceItem[] = [
  {
    id: "registration-form",
    title: "Paper registration form",
    description: "Document · Open the form",
    kind: "document",
    link: "https://example.com/registration.pdf",
  },
  {
    id: "registration-guidance",
    title: "NHS registration guidance",
    description: "Website · Read the guidance",
    kind: "link",
    link: "https://www.nhs.uk/nhs-services/gps/how-to-register-with-a-gp-surgery/",
  },
  {
    id: "practice-introduction",
    title: "Getting started with your practice",
    description: "Video · Watch an introduction",
    kind: "video",
    link: "https://example.com/introduction",
  },
];
