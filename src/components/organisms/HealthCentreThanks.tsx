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
    <div className="space-y-3">
      {acknowledgements.map(({ organisation, people }) => (
        <section key={organisation} className="space-y-1">
          <h3 className="font-sans text-base font-semibold tracking-normal text-primary">
            {organisation}
          </h3>
          <p className="text-base leading-5 md:text-body md:leading-snug">
            {people.join(", ")}.
          </p>
        </section>
      ))}
    </div>
  );
}
