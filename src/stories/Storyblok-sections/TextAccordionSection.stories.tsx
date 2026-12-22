import type { Meta, StoryObj } from "@storybook/react-vite";
import TextAccordionSection, { type TextAccordionSectionProps } from "@/components/organisms/TextAccordionSection";

const items: TextAccordionSectionProps["items"] = [
  {
    id: "prepare",
    title: "How can I prepare for my visit?",
    body: <><p>Read the information provided with your appointment letter.</p><p>You can also <a href="https://example.com/patient-information">read the patient information online</a>.</p></>,
  },
  { id: "location", title: "Where will my appointment be?", body: "Check the location stated on your appointment letter. Contact the practice if you are unsure where to attend." },
  { id: "questions", title: "Who can answer my questions?", body: "Contact the practice team using the details in your appointment information." },
];

const meta = {
  title: "Storyblok sections/TextAccordionSection",
  component: TextAccordionSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "An introduction beside a native expandable list on desktop, stacked on smaller screens. One item can open per section, with independent groups for separate instances. It renders its items directly and does not nest another section. Body text supports inline links and lists." } },
  },
} satisfies Meta<TextAccordionSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Before your visit",
    title: "Information about your appointment.",
    subtitle: "Find answers to common questions about attending the service.",
    body: <p>Keep your appointment details to hand. <a href="https://example.com/contact">Contact the practice</a> if you need help with your visit.</p>,
    items,
  },
};

export const WithoutOptionalFields: Story = {
  args: { title: "Your questions answered", items },
};

export const FormattedAnswers: Story = {
  args: {
    title: "Preparing for your visit",
    body: "Your appointment information explains what you need to bring.",
    items: [
      { id: "checklist", title: "What information should I have ready?", body: <><p>It may help to have:</p><ul><li>Your appointment details.</li><li>A list of questions you want to ask.</li></ul><p>Read the <a href="https://example.com/checklist">full appointment checklist</a>.</p></> },
      ...items,
    ],
  },
};

export const IndependentGroups: Story = {
  args: { title: "Before your visit", items },
  render: args => <><TextAccordionSection {...args} /><TextAccordionSection {...args} title="After your visit" /></>,
};

export const LongContent: Story = {
  args: {
    title: "Find the practical information you need before attending an appointment",
    subtitle: "This example checks longer headings and questions on narrow screens.",
    items: [
      { id: "long-question", title: "What should I do if I need support understanding my appointment information or finding the right location?", body: "Contact the practice team using the details provided on your appointment letter. Explain what help you need so the team can guide you to the appropriate information." },
      ...items,
    ],
  },
};
