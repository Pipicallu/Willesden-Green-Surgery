import type { Meta, StoryObj } from "@storybook/react-vite";
import MapSection from "@/components/organisms/MapSection";

const meta = {
  title: "Organisms/MapSection",
  component: MapSection,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Interactive map showing both practice locations. The branch switch sits above the address details and map. Details stack above the map on mobile; desktop uses two columns with the map 1.5 times as wide as the details. Click a branch or pin to select it; hover previews details and the explicit Google Maps link opens the place. The details never cover the map.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof MapSection>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="min-h-screen">
      <MapSection />
    </div>
  ),
};
