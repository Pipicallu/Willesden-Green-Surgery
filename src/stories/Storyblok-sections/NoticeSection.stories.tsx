import type { Meta, StoryObj } from "@storybook/react-vite";
import NoticeSection, { type NoticeSectionProps } from "@/components/organisms/NoticeSection";

const meta = {
  title: "Storyblok sections/NoticeSection",
  component: NoticeSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "A borderless notice with a soft tinted background and a circular icon. Information uses the site's pale teal; warnings use a light warning tint. The optional heading and rich-text message support inline links. Static notices do not announce themselves as live alerts." } },
  },
} satisfies Meta<NoticeSectionProps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Check before you travel",
    status: "information",
    body: <p>Please check the location shown on your appointment letter. If you are unsure where to attend, <a href="/ultrasound-surgery">view our service information</a> or contact the practice.</p>,
  },
};

export const Warning: Story = {
  args: {
    title: "Check your appointment location",
    status: "warning",
    body: "Your appointment may be at a different location from your usual practice. Check the address on your appointment letter before travelling.",
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    status: "information",
    body: "Contact the practice if you need this information in another format.",
  },
};

export const LongContent: Story = {
  args: {
    title: "Please check your appointment details and contact the practice if you need help",
    status: "information",
    body: <><p>Before travelling, check the date, time and location shown on your appointment letter. The practice team can help if any details are unclear.</p><ul><li>Have your appointment information ready.</li><li>Tell reception what you need help with.</li></ul><p>See our <a href="/new-patients">practice information</a> for further guidance.</p></>,
  },
};
