import type { Meta, StoryObj } from "@storybook/react-vite";
import NewsPreviewList from "@/components/molecules/NewsPreviewList";
import { newsExamples } from "../organisms/newsExamples";

const meta = {
  title: "Molecules/NewsPreviewList",
  component: NewsPreviewList,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "Compact article links shared by the desktop news drawer and mobile navigation. Each link has a thumbnail or decorative fallback, an optional publication date and a title. Two previews fit within the scrolling mobile navigation. Summaries are reserved for the full news page." } },
  },
  decorators: [(Story) => <div className="max-w-sm rounded-lg bg-muted p-4"><Story /></div>],
} satisfies Meta<typeof NewsPreviewList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MobilePreviews: Story = { args: { articles: newsExamples.slice(0, 2) } };
export const WithoutImages: Story = { args: { articles: newsExamples.map(({ image: _image, ...article }) => article) } };
export const LongTitle: Story = {
  args: { articles: [{ ...newsExamples[0], title: "How patients can share their experiences and ideas to help shape the practice and the services we offer to the local community" }] },
};
