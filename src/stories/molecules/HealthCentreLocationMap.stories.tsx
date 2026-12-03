import type { Meta, StoryObj } from "@storybook/react-vite";
import HealthCentreLocationMap from "@/components/molecules/HealthCentreLocationMap";

const meta = {
  title: "Molecules/HealthCentreLocationMap",
  component: HealthCentreLocationMap,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof HealthCentreLocationMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
