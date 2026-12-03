import InlineDisclosure from "@/components/molecules/InlineDisclosure";

export default function HealthCentreOfferings() {
  return (
    <InlineDisclosure title="What the new centre will offer">
      <p>The proposed 1,000 m² hub would offer:</p>
      <ul className="list-disc space-y-3 pl-5 text-base">
        <li>
          A parkside location near running routes, sports facilities and an
          outdoor gym.
        </li>
        <li>A new community plaza and food truck.</li>
        <li>An integrated coffee shop with indoor and outdoor seating.</li>
        <li>
          A community padel court and exercise-on-referral programmes to support
          activity and social connection.
        </li>
        <li>
          15 clinical rooms for integrated neighbourhood teams, mental health
          professionals, physiotherapists, dietitians and other healthcare roles.
        </li>
        <li>A surgical procedures suite for care closer to home.</li>
        <li>
          Two community wellbeing studios for fitness classes, yoga and group
          therapy.
        </li>
        <li>A 140 m² community hall with a kitchen and office space for events.</li>
        <li>A community pharmacy serving patients and park visitors.</li>
      </ul>
    </InlineDisclosure>
  );
}
