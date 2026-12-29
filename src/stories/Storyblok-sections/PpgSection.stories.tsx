import type { Meta, StoryObj } from "@storybook/react-vite";
import PpgSection, { type PpgSectionProps } from "@/components/organisms/PpgSection";

const meta = {
  title: "Storyblok sections/PpgSection",
  component: PpgSection,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "Homepage invitation to join the Patient Participation Group. The next meeting date is the only editorial field; leaving it blank displays Date to be confirmed. Committee details and contact information use the shared practice data. A muted panel with white meeting and member cards uses the site's shared heading fonts, spacing and rounded corners without box shadows. Desktop uses two columns and mobile stacks them. Committee names slide in slowly from the right once on scroll, respecting reduced-motion preferences. The scheduled date below is an illustrative Storybook fixture, not an announced meeting.",
      },
    },
  },
} satisfies Meta<PpgSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DateToBeConfirmed: Story = {
  args: { nextMeeting: "" },
};

export const ScheduledMeeting: Story = {
  args: { nextMeeting: "2027-01-14 18:30" },
};
