import InlineDisclosure from "@/components/molecules/InlineDisclosure";

export default function HealthCentreWhyNewHome() {
  return (
    <InlineDisclosure title="Why the surgery needs a new home">
      <p>
        Our current premises cannot provide enough clinical space for 15,000
        patients, putting the surgery at risk of closure. NHS Brent has identified
        Cricklewood as its highest priority for new healthcare space.
      </p>
      <p>
        The disused, pre-war Gladstone Centre offers an opportunity for a new hub
        beside the park, subject to Metropolitan Open Land planning restrictions.
      </p>
      <p>The proposal includes:</p>
      <ul className="list-disc space-y-2 pl-5 text-base">
        <li>£8m capital investment and 50+ local jobs.</li>
        <li>
          1,000 m² of health and community space, with potential capacity for
          20,000 patients.
        </li>
        <li>A 300 m² green plaza and landscaping.</li>
      </ul>
    </InlineDisclosure>
  );
}
