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
          "Nine connected steps with photos, a location map, tabbed plans, acknowledgements, a project email link and searchable FAQs. A single smooth curve connects each pair of dots and follows them as the layout changes.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof HealthCentreTimeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
