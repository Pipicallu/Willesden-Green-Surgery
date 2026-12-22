import type { Meta, StoryObj } from "@storybook/react-vite";
import ResourcesSection, {
  type ResourcesSectionProps,
} from "@/components/organisms/ResourcesSection";
import { registrationResources } from "./newPatientsExamples";

const meta = {
  title: "Storyblok sections/ResourcesSection",
  component: ResourcesSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A flat resource list. Document, video and link kinds determine the icon; the whole row is a named link. Descriptions are optional. Example destinations are illustrative.",
      },
    },
  },
} satisfies Meta<ResourcesSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Keep these handy",
    title: "Useful information",
    subtitle: "Forms and guidance to help you get started.",
    items: registrationResources,
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "Resources",
    items: registrationResources.map(({ description, ...item }) => item),
  },
};

export const WithLongTitles: Story = {
  args: {
    title: "Registration resources",
    items: [
      {
        ...registrationResources[0],
        title: "Your guide to completing the practice registration form",
        description: "Document · Open the form and contact reception for support.",
      },
      registrationResources[1],
    ],
  },
};
