import type { Meta, StoryObj } from "@storybook/react-vite";
import HealthCentreThanks from "@/components/organisms/HealthCentreThanks";

const meta = {
  title: "Organisms/HealthCentreThanks",
  component: HealthCentreThanks,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof HealthCentreThanks>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
