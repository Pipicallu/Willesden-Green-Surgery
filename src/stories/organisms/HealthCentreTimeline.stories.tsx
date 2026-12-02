import type { Meta, StoryObj } from "@storybook/react-vite";
import HealthCentreTimeline from "@/components/organisms/HealthCentreTimeline";

const meta = {
  title: "Organisms/HealthCentreTimeline",
  component: HealthCentreTimeline,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Three timeline steps with the second reversed. The background SVG retains sample coordinates while dot measurement is developed.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof HealthCentreTimeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
