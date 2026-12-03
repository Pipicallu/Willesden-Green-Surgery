import type { Meta, StoryObj } from "@storybook/react-vite";
import HealthCentrePlans from "@/components/molecules/HealthCentrePlans";

const meta = {
  title: "Molecules/HealthCentrePlans",
  component: HealthCentrePlans,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof HealthCentrePlans>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
