import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapPin } from "lucide-react";
import HighlightsSection, { type HighlightsSectionProps } from "@/components/organisms/HighlightsSection";

const highlights: HighlightsSectionProps["highlights"] = [
  { id: "information", title: "Understand your appointment", description: "Clear information about what to expect and the next steps." },
  { id: "people", title: "Meet your specialists", description: "Learn about the people providing the service." },
  { id: "preparation", title: "Plan your visit", description: "Check the practical information in your appointment letter." },
  { id: "location", title: "Find your local service", description: "View the locations and how to get there.", icon: MapPin },
];

const meta = {
  title: "Storyblok sections/HighlightsSection",
  component: HighlightsSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "A fixed introduction and highlights layout. The optional image comparison is a native disclosure containing two images, not a nested section. Highlights and image captions remain left-aligned; headings centre on mobile. Sample images and copy are illustrative." } },
  },
} satisfies Meta<HighlightsSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "About the service",
    title: "Specialist care, closer to home.",
    subtitle: "Practical information to help you prepare for your visit.",
    body: <><p>Find out about the service and the people who provide it.</p><p>Your appointment letter explains what to expect and where to attend. You can also <a href="https://example.com/patient-information">read the patient information</a>.</p></>,
    highlights,
    comparison: {
      title: "View example images",
      firstImage: {
        src: "/ultrasound-surgery/no-scar.png",
        description: "First illustrative image of a hand for comparison",
        caption: "First example · Illustrative image",
      },
      secondImage: {
        src: "/ultrasound-surgery/scar.png",
        description: "Second illustrative image of a hand for comparison",
        caption: "Second example · Illustrative image",
      },
    },
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "What to expect",
    body: "Read the information provided before your appointment.",
    highlights: [
      { id: "before", title: "Before your appointment" },
      { id: "during", title: "During your visit" },
      { id: "after", title: "Next steps" },
    ],
  },
};

export const FormattedHighlights: Story = {
  args: {
    title: "Plan your visit",
    body: <p>Keep your <strong>appointment letter</strong> handy when planning your journey.</p>,
    highlights: [
      { id: "directions", title: "Check your destination", icon: MapPin, description: <><p>Confirm which site is on your appointment letter.</p><p><a href="https://example.com/locations">Read the location information</a>.</p></> },
      { id: "checklist", title: "Prepare what you need", description: <ul><li>Your appointment details.</li><li>A list of questions you want to ask.</li></ul> },
    ],
  },
};

export const LongContent: Story = {
  args: {
    title: "Information to help you prepare for your first appointment with the service",
    subtitle: "This example checks how longer headings and descriptions wrap without changing the fixed responsive layout.",
    body: "Contact the practice if you need help finding the information you need before attending your appointment.",
    highlights: [
      { id: "support", title: "Ask about support or information in another format before your visit", description: "Speak to the practice team if you need support with your appointment information or have a question about preparing for your visit." },
      ...highlights,
    ],
  },
};
