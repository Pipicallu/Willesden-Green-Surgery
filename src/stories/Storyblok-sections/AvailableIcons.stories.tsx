import type { Meta, StoryObj } from "@storybook/react-vite";
import { icons } from "lucide-react";
import { useState } from "react";

function AvailableIcons() {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase().replace(/[\s_-]/g, "");
  const matches = Object.entries(icons).filter(([name]) =>
    name.toLowerCase().includes(search),
  );

  return (
    <>
      <label className="mb-4 flex max-w-xl flex-col gap-2">
        Search icons
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try laptop, arrow up or stethoscope"
          className="min-h-12 rounded-lg border bg-card px-4 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
      </label>
      <p role="status" className="mb-6 text-primary/80">
        {matches.length} of {Object.keys(icons).length} icons. Hover for the name.
      </p>
      {matches.length === 0 && <p>No icons match “{query}”.</p>}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
        {matches.map(([name, Icon]) => (
          <div
            key={name}
            title={name}
            className="flex min-w-0 flex-col items-center gap-3 rounded-lg border bg-card p-4 hover:bg-accent"
          >
            <Icon className="size-7 text-icon" aria-hidden="true" />
            <span className="block w-full truncate text-center font-mono text-xs">
              {name}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

const meta = {
  title: "Storyblok sections/AvailableIcons",
  component: AvailableIcons,
  parameters: { layout: "padded", controls: { disable: true } },
} satisfies Meta<typeof AvailableIcons>;

export default meta;
type Story = StoryObj<typeof meta>;
export const AllIcons: Story = {};
