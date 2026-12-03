import InlineDisclosure from "@/components/molecules/InlineDisclosure";

const acknowledgements = [
  {
    organisation: "Brent Council",
    people: [
      "Cllr Muhammed Butt",
      "Tanveer Ghani",
      "Cllr Teo Benea",
      "Cllr Liz Dixon",
    ],
  },
  {
    organisation: "NHS North West London ICB",
    people: [
      "Simon Mills",
      "Robyn Duran",
      "Tom Shakespeare",
      "Javina Sehgal",
      "Dr Rammya Mathew",
    ],
  },
];

export default function HealthCentreThanks() {
  return (
    <InlineDisclosure title="Read our special thanks">
      <p>
        Thank you to the council and NHS colleagues whose support helped secure
        a future for the practice and make this proposal possible.
      </p>
      {acknowledgements.map(({ organisation, people }) => (
        <section key={organisation} className="space-y-1">
          <h3 className="font-sans text-base font-semibold tracking-normal text-primary">
            {organisation}
          </h3>
          <p>{people.join(", ")}.</p>
        </section>
      ))}
    </InlineDisclosure>
  );
}
