import type { Meta, StoryObj } from "@storybook/react-vite";
import CardGridSection, {
  type CardGridSectionProps,
} from "@/components/organisms/CardGridSection";
import { registrationCards } from "./newPatientsExamples";

const meta = {
  title: "Storyblok sections/CardGridSection",
  component: CardGridSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A flat section with a fixed responsive card grid. Cards and their optional actions are rendered directly inside the section. Example destinations are illustrative.",
      },
    },
  },
} satisfies Meta<CardGridSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Choose how to get started",
    title: "Join our practice",
    subtitle: "Choose the registration option that works for you.",
    cards: registrationCards,
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    cards: [
      {
        id: "registration-support",
        title: "Need some support?",
        description: "Contact reception if you would like help with your form.",
      },
      {
        id: "next-steps",
        title: "What happens next?",
        description: "The practice team will explain the next steps.",
      },
    ],
  },
};

export const WithFormattedContent: Story = {
  args: {
    title: "Ways we can help",
    cards: [
      {
        id: "guidance",
        title: "Registration guidance",
        description: (
          <p>
            Read the{" "}
            <a href="https://www.nhs.uk/nhs-services/gps/how-to-register-with-a-gp-surgery/">
              NHS registration guidance
            </a>{" "}
            before getting started.
          </p>
        ),
      },
      registrationCards[0],
      {
        id: "long-action",
        title: "Help with your form",
        description: "The action grows to fit longer labels without clipping.",
        action: {
          label: "Get help completing your practice registration form",
          link: "https://example.com/help",
        },
      },
    ],
  },
};
