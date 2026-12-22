import type { Meta, StoryObj } from "@storybook/react-vite";
import PageHero, { type PageHeroProps } from "@/components/organisms/PageHero";

const meta = {
  title: "Storyblok sections/PageHero",
  component: PageHero,
  args: {
    title: "Join our Practice",
  },
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Page introduction with a required title and subtitle, optional eyebrow, tagline, image and action link. Text and image stack on mobile and sit side by side on larger screens. Without an image, content uses one column aligned to the same content width and gutters as the other sections. Text is centred on mobile and left-aligned from the small breakpoint upwards.",
      },
    },
  },
} satisfies Meta<PageHeroProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    subtitle: "Find out how to join our practice.",
  },
};

export const WithImage: Story = {
  args: {
    eyebrow: "Welcome to Willesden Green Surgery",
    title: "Join our practice",
    tagline: "Your local NHS GP surgery",
    subtitle: "Find out how to register and what to expect when you join us.",
    image: {
      src: "/team-image.png",
      description: "The Willesden Green Surgery team outside the practice",
    },
    action: {
      label: "Read registration guidance",
      link: "https://www.nhs.uk/nhs-services/gps/how-to-register-with-a-gp-surgery/",
    },
  },
};

export const WithoutImage: Story = {
  args: {
    eyebrow: "Welcome to Willesden Green Surgery",
    title: "Join our practice",
    tagline: "Your local NHS GP surgery",
    subtitle: "Find out how to register and what to expect when you join us.",
    action: {
      label: "Read registration guidance",
      link: "https://www.nhs.uk/nhs-services/gps/how-to-register-with-a-gp-surgery/",
    },
  },
};
