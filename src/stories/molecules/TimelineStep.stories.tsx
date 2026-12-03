import type { Meta, StoryObj } from "@storybook/react-vite";
import TimelineStep from "@/components/molecules/TimelineStep";

const meta = {
  title: "Molecules/TimelineStep",
  component: TimelineStep,
  args: {
    stepNumber: "01",
    eyebrow: "The opportunity",
    title: "First, we need room to grow.",
    description:
      "Our surgery serves 15,000 people. It's clinical space can no longer accommodate the growing demand for care.",
    img: "/health-center-3d.png",
    blobPath: `
  M 38 6
  C 62 6, 94 13, 94 37
  C 94 61, 86 91, 62 91
  C 38 91, 5 90, 5 66
  C 5 42, 14 6, 38 6
  Z
`,
    backgroundBlobPath: `
  M 61 6
  C 85 6, 96 33, 96 57
  C 96 81, 59 94, 35 94
  C 11 94, 5 64, 5 40
  C 5 16, 37 6, 61 6
  Z
`,
    reverse: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          "A timeline step with an optional eyebrow, title, description, and a masked image over an independently shaped pale teal blob background.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TimelineStep>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutImage: Story = {
  args: {
    stepNumber: "09",
    eyebrow: "Your questions",
    title: "Let’s make things clear.",
    description: "Start with the questions that matter to you.",
    img: undefined,
    blobPath: undefined,
  },
};
