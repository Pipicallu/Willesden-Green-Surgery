import type { Meta, StoryObj } from "@storybook/react-vite";
import PracticeNewsDrawer from "@/components/organisms/PracticeNewsDrawer";
import { newsExamples } from "./newsExamples";

const meta = {
  title: "Organisms/PracticeNewsDrawer",
  component: PracticeNewsDrawer,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "Desktop right-edge news tab opening a keyboard-accessible drawer. It shows up to three pinned article previews and a link to all practice news. The drawer closes on Escape, returns focus to its trigger and closes when resized below the desktop breakpoint. Mobile uses previews inside the navigation menu instead. Example stories use illustrative content; no dates are announced here.",
      },
    },
  },
  decorators: [(Story) => <div className="min-h-screen bg-muted p-8"><p className="max-w-md text-primary/80">At desktop widths, open Practice news using the right-edge tab.</p><Story /></div>],
} satisfies Meta<typeof PracticeNewsDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreePinnedArticles: Story = { args: { articles: newsExamples } };
export const NoPinnedArticles: Story = { args: { articles: [] } };
export const OnePinnedArticle: Story = { args: { articles: newsExamples.slice(0, 1) } };
