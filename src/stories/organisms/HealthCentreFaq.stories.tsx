import type { Meta, StoryObj } from "@storybook/react-vite";
import HealthCentreFaq from "@/components/organisms/HealthCentreFaq";

const meta = {
  title: "Organisms/HealthCentreFaq",
  component: HealthCentreFaq,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof HealthCentreFaq>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
