import type { Meta, StoryObj } from "@storybook/react-vite";
import TextSection, { type TextSectionProps } from "@/components/organisms/TextSection";

const meta = {
  title: "Storyblok sections/TextSection",
  component: TextSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "A flat text section for paragraphs, inline links and lists. The heading and content align with the other sections; spacing, typography and responsive behaviour belong to the component." } },
  },
} satisfies Meta<TextSectionProps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Information for patients",
    title: "Care that fits around you.",
    subtitle: "Useful information, clearly explained.",
    body: (
      <>
        <p>You can use the <a href="https://www.nhs.uk/nhs-app/">NHS App</a> to access a range of services. Our practice team can help you find the information you need.</p>
        <p>Before contacting the practice, it can help to have:</p>
        <ul>
          <li>Your name and contact details.</li>
          <li>A short explanation of what you need help with.</li>
          <li>Any questions you would like to ask.</li>
        </ul>
        <p>If you need information in another format, please speak to the practice team.</p>
      </>
    ),
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "Contacting the practice",
    body: "Speak to reception if you need help finding the right information.",
  },
};

export const LongContent: Story = {
  args: {
    title: "Information and support when you need help finding the right service",
    subtitle: "A longer introduction should wrap naturally at each screen size while keeping the same alignment as the rest of the page.",
    body: (
      <>
        <p>Tell the practice team what you need help with and they can explain the available next steps. If you need information in another format, mention this when contacting reception.</p>
        <ol><li>Read the information for the service.</li><li>Make a note of your questions.</li><li>Contact the practice if you need further support.</li></ol>
        <p>Read the <a href="https://www.nhs.uk/nhs-services/gps/">NHS guide to GP services</a> for further information.</p>
      </>
    ),
  },
};
