import type { Meta, StoryObj } from "@storybook/react-vite";
import LocationsSection, { type LocationsSectionProps } from "@/components/organisms/LocationsSection";

const meta = {
  title: "Storyblok sections/LocationsSection",
  component: LocationsSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "Matches the ultrasound page: optional introduction on the left and location columns with vertical dividers on desktop. Without a title, the whole introduction and its divider are omitted and locations use the full content width. Locations stack on smaller screens, without cards, photos or icons. Plain map links require no client hydration. Story destinations using example.com are illustrative." } },
  },
} satisfies Meta<LocationsSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Where to find us",
    title: "Two local operating locations.",
    subtitle: "Check your appointment details to confirm which location to attend.",
    locations: [
      { id: "lonsdale", name: "Lonsdale Medical Centre", address: "24 Lonsdale Road\nLondon\nNW6 6RR", mapLink: "https://www.google.com/maps/search/?api=1&query=Lonsdale+Medical+Centre+24+Lonsdale+Road+NW6+6RR" },
      { id: "queens-park", name: "Queen’s Park branch", address: "Albert Road\nLondon\nNW6 5DE", mapLink: "https://www.google.com/maps/search/?api=1&query=Willesden+Green+Surgery+Queens+Park+Albert+Road+NW6+5DE" },
    ],
  },
};

export const WithoutOptionalFields: Story = {
  args: { locations: Default.args!.locations! },
};

export const WithoutTitle: Story = {
  args: {
    eyebrow: "Hidden without a title",
    subtitle: "This introduction is omitted when the title is blank.",
    title: "",
    locations: Default.args!.locations!,
  },
};

export const StackedSections: Story = {
  args: { ...Default.args, locations: Default.args!.locations! },
  render: (args) => (
    <div className="space-y-2 md:space-y-0">
      <LocationsSection {...args} />
      <LocationsSection locations={[
        { id: "north", name: "Example North Clinic", address: "10 Example Road\nLondon", mapLink: "https://example.com/north" },
        { id: "south", name: "Example South Clinic", address: "20 Example Road\nLondon", mapLink: "https://example.com/south" },
      ]} />
    </div>
  ),
};

export const SingleLocation: Story = {
  args: { title: "Where to find us", locations: [Default.args!.locations![0]] },
};

export const MultipleLocations: Story = {
  args: {
    title: "Our service locations",
    locations: [
      ...Default.args!.locations!,
      { id: "willesden", name: "Willesden Green Surgery", address: "59 Anson Road\nLondon\nNW2 3UY", mapLink: "https://www.google.com/maps/search/?api=1&query=Willesden+Green+Surgery+59+Anson+Road+NW2+3UY" },
    ],
  },
};

export const WithLongAddress: Story = {
  args: {
    title: "Find your appointment location",
    locations: [{ id: "long-address-example", name: "Example Community Health and Wellbeing Centre", address: "Patient entrance, ground floor\nExample Community Services Building\n123 Example Avenue\nExample District\nLondon\nAB1 2CD", mapLink: "https://example.com/maps" }],
  },
};
