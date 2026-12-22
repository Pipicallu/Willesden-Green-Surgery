import type { Meta, StoryObj } from "@storybook/react-vite";
import AccordionSection, {
  type AccordionSectionProps,
} from "@/components/organisms/AccordionSection";
import { registrationQuestions } from "./newPatientsExamples";

const meta = {
  title: "Storyblok sections/AccordionSection",
  component: AccordionSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Native details/summary disclosures. One answer can be open per section; separate section instances have independent groups. Bodies support plain text or formatted React content, including inline links.",
      },
    },
  },
} satisfies Meta<AccordionSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "A little more information",
    title: "Your registration questions",
    subtitle: "Find answers to common questions about joining the practice.",
    items: registrationQuestions,
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "Frequently asked questions",
    items: registrationQuestions,
  },
};

export const IndependentGroups: Story = {
  args: {
    title: "Registration questions",
    items: registrationQuestions,
  },
  render: (args) => (
    <>
      <AccordionSection {...args} />
      <AccordionSection {...args} title="More information" />
    </>
  ),
};
