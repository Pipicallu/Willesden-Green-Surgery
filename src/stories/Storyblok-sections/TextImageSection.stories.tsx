import type { Meta, StoryObj } from "@storybook/react-vite";
import TextImageSection, { type TextImageSectionProps } from "@/components/organisms/TextImageSection";

const meta = {
  title: "Storyblok sections/TextImageSection",
  component: TextImageSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "A fixed text-and-image section. Text appears first on mobile and beside the image from the medium breakpoint. Photos retain their natural aspect ratio so the full image remains visible. An omitted image uses one full-width column. Caption and action are optional; editors do not choose columns, alignment or button sizes." } },
  },
} satisfies Meta<TextImageSectionProps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Our practice",
    title: "Local people. Personal care.",
    subtitle: "Meet the people who make our practice.",
    body: (
      <>
        <p>From your first conversation with reception to specialist care, our team is here to help you find the right support.</p>
        <p>Find out more about the <a href="/team">people working across the practice</a> and the services they provide.</p>
      </>
    ),
    image: { src: "/team-image.png", description: "The Willesden Green Surgery team outside the practice", caption: "The Willesden Green Surgery team." },
    action: { label: "Meet our team", link: "/team" },
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "Your practice team",
    body: "Our team can help you find information about the practice and its services.",
  },
};

export const WithoutImage: Story = {
  args: {
    eyebrow: "Our practice",
    title: "Find the support you need",
    subtitle: "The text remains aligned with the other sections when no image is supplied.",
    body: "Contact the practice team if you need support finding information about our services.",
    action: { label: "Meet our team", link: "/team" },
  },
};

export const LongContent: Story = {
  args: {
    title: "Meet the people helping our local community access care and information",
    body: <><p>Our team works together to support people using the practice. Speak to reception if you need help finding the right information.</p><ul><li>Find information about the team.</li><li>Learn about the services available.</li><li>Ask for help if information is unclear.</li></ul></>,
    image: { src: "/team-image.png", description: "The practice team", caption: "A longer caption wraps below the image without changing the text column or the section's overall width." },
    action: { label: "Find out more about the people working across our practice", link: "/team" },
  },
};
