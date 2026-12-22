import type { Meta, StoryObj } from "@storybook/react-vite";
import PeopleSection, { type PeopleSectionProps } from "@/components/organisms/PeopleSection";

const meta = {
  title: "Storyblok sections/PeopleSection",
  component: PeopleSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "A flat portrait collection with fixed responsive columns. Editors supply names, roles, optional organisations and photos. Portraits load lazily and omitted photos use a decorative fallback. This section is separate from the custom team directory." } },
  },
} satisfies Meta<PeopleSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Meet your specialists",
    title: "Experienced hands. Local care.",
    subtitle: "Get to know the specialists providing the service.",
    people: [
      { id: "matteo", name: "Dr Matteo Bernardotto", role: "Consultant in Musculoskeletal, Sports & Exercise Medicine", organisation: "UCLH", image: { src: "/ultrasound-surgery/matteo.png", description: "Dr Matteo Bernardotto" } },
      { id: "david", name: "Dr David Zargaran", role: "Consultant in Plastic Hand Surgery", organisation: "St George’s Hospital", image: { src: "/ultrasound-surgery/david.png", description: "Dr David Zargaran" } },
      { id: "muhammad", name: "Dr Muhammad Najim", role: "GP with special interest in MSK", organisation: "Willesden Green Surgery", image: { src: "/ultrasound-surgery/muhammad.png", description: "Dr Muhammad Najim" } },
    ],
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "Your practice team",
    people: [{ id: "muhammad", name: "Dr Muhammad Najim", role: "GP with special interest in MSK" }],
  },
};

export const SinglePerson: Story = {
  args: { ...Default.args, title: "Meet your specialist", people: [Default.args!.people![0]] },
};

export const WithLongNamesAndRoles: Story = {
  args: {
    title: "Meet the people providing your care",
    people: [
      { id: "long-name-example", name: "Dr Alexandra Montgomery-Wellington", role: "Illustrative specialist role with a longer description that wraps naturally across multiple lines", organisation: "Example organisation and community service partnership" },
      Default.args!.people![1],
    ],
  },
};
