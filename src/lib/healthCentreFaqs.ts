export const projectEmail = "nhsnwl.nw2brent@nhs.net";
export const projectEmailHref = `mailto:${projectEmail}?subject=${encodeURIComponent(
  "New Health & Wellbeing Hub in Gladstone Park",
)}`;
export const consultationUrl = "https://www.willesdengreensurgery.nhs.uk/new-hub";
export const factCheckUrl = "https://www.willesdengreensurgery.nhs.uk/keyfacts";

export type HealthCentreQuestion = {
  id: string;
  question: string;
  answer: string;
};

// Concise summaries of the 20 FAQs on the practice's consultation page.
// The first five correspond to the featured questions in the page design.
export const healthCentreFaqs: HealthCentreQuestion[] = [
  {
    id: "relocation",
    question: "Why does the surgery need to move?",
    answer:
      "The current Anson Road premises are too small for the practice’s 15,000 patients. An NHS estates inspection rated the building Condition D, or inoperable. An independent review of around 20 alternatives identified the Gladstone Centre as the only viable local option. The temporary Queen’s Park branch is also scheduled for redevelopment. The GLA has requested further evidence before the proposal can progress; planning approval is not guaranteed.",
  },
  {
    id: "trees",
    question: "Will any trees or green space be removed?",
    answer:
      "The practice says the proposal retains all existing trees and greenery. A tree survey has informed the design, including a diagonal entrance path intended to avoid the street-facing trees.",
  },
  {
    id: "toilets",
    question: "Will public toilets be available?",
    answer:
      "Yes. The proposed hub includes eight toilets, with all but one available to the public, alongside baby changing and feeding facilities. Staff would oversee cleanliness during the day.",
  },
  {
    id: "transport",
    question: "What about traffic and parking?",
    answer:
      "An independent transport assessment is planned, with mitigation to be agreed with Brent Council and TfL. Planning policy for Metropolitan Open Land prioritises walking, cycling and public transport over additional car parking. The practice also identifies approximately 60–70 existing pay-and-display spaces along Kendal Road, within walking distance.",
  },
  {
    id: "community-funding",
    question: "How is the community space funded?",
    answer:
      "Brent Council’s Community Infrastructure Levy funding would support the community hall. The council would retain the freehold, with a local not-for-profit charity managing the hall through a long-term peppercorn sublease. The charity would cover running costs rather than generate profits. It has not yet been formed; interested community organisations can contact the project team.",
  },
  {
    id: "site-boundary",
    question: "Will the development extend beyond the existing site?",
    answer:
      "The proposal is intended to stay within the existing Gladstone Centre brownfield site, without extending into the surrounding park’s green space.",
  },
  {
    id: "metropolitan-open-land",
    question: "What is Metropolitan Open Land?",
    answer:
      "Metropolitan Open Land is a London planning designation that protects open space, similar to Green Belt protection. Development is normally restricted. Exceptions require very special circumstances, which can include essential public services where no suitable alternative site exists.",
  },
  {
    id: "alternative-sites",
    question: "Could the NHS space be built somewhere else?",
    answer:
      "The practice needs approximately 600–1,000 square metres within about a mile of Anson Road. An NHS-commissioned review considered around 20 options. Earlier proposals at Chichele Road and Shoot-Up Hill were rejected because of acquisition costs. The practice says Gladstone Centre is the only viable council-owned local site, and that modern accessibility and environmental standards limit conversion options.",
  },
  {
    id: "footfall",
    question: "How many people are expected to use the hub?",
    answer:
      "The practice reports around 180–190 face-to-face appointments per working day across its two current sites at the winter peak, with summer demand about 30% lower. These figures exclude accompanying relatives or carers. The proposed padel court would accommodate four players per hour. Community activities would be managed with regard to local feedback and appropriate capacity.",
  },
  {
    id: "catchment",
    question: "What would the practice’s catchment area be?",
    answer:
      "The catchment would be reviewed with NHS approval if the two existing sites are consolidated. The practice anticipates a local area of roughly a 1.5-mile radius, or the NW2, NW10 1 and NW10 2 postcodes. The quoted 20,000-patient capacity allows for potential long-term growth; it is not a guaranteed future list size.",
  },
  {
    id: "community-space-size",
    question: "Why can’t there be more community space?",
    answer:
      "The proposal seeks to replace the existing community hall with a similar 140–150 square metre hall and associated facilities. The practice says GLA advice limits replacement community space on Metropolitan Open Land and requires evidence of the existing hall’s use. Permission to replace the hall is therefore still subject to that evidence and the planning process.",
  },
  {
    id: "indoor-sport",
    question: "Could the site provide indoor sports facilities instead?",
    answer:
      "According to the practice, pre-planning advice from the GLA did not support indoor facilities such as a gym, swimming pool or sports hall on this Metropolitan Open Land site. Outdoor sport is treated differently, which is why an outdoor padel court is being considered.",
  },
  {
    id: "outdoor-gym",
    question: "Can the nearby outdoor gym equipment be replaced?",
    answer:
      "The adjacent playground and outdoor gym are separate from this development. Requests about that equipment should go to Brent’s parks team at brent.parks.services@brent.gov.uk.",
  },
  {
    id: "coffee-shop",
    question: "Why include a coffee shop, and when would it open?",
    answer:
      "Resident focus groups asked for less intimidating waiting areas with social space and cafés. The proposal therefore integrates a café into the hub, rather than creating a standalone coffee shop. Plans include street access and seven-day opening, with weekday hours of at least 8am–6.30pm. Size and opening arrangements remain open to feedback and planning constraints.",
  },
  {
    id: "pharmacy",
    question: "Would the pharmacy compete with existing local pharmacies?",
    answer:
      "The proposal is for an existing local pharmacy to relocate into the hub, rather than for a new community pharmacy contract. The practice reports that there is currently no community pharmacy within half a mile of the site.",
  },
  {
    id: "opening-days",
    question: "How many days a week would the building open?",
    answer:
      "The proposal is for the building to open seven days a week. This describes the building’s opening days rather than confirming opening hours for every individual service.",
  },
  {
    id: "maintenance",
    question: "Who would maintain and service the building?",
    answer:
      "The tenants would share responsibility for maintenance and servicing. This would include the surgery, the pharmacy and the charitable organisation managing the community facilities.",
  },
  {
    id: "cycle-storage",
    question: "Will cycle storage be provided?",
    answer:
      "Yes. Cycle storage has been included in the updated plans.",
  },
  {
    id: "reuse-building",
    question: "Could the current Gladstone Centre building be reused?",
    answer:
      "The practice reports that structural engineers consider the building, dating from around 1940, to be beyond its typical design life. Flood-risk requirements would also mean raising a replacement building by approximately 60 centimetres. NHS North West London concluded that bringing the existing structure up to modern standards would not be technically or economically viable.",
  },
  {
    id: "consultation-publicity",
    question: "How has the consultation been advertised?",
    answer:
      "The practice lists around 10,000 leaflets delivered within half a mile, Brent’s Have Your Say website, a park noticeboard poster, community WhatsApp and Facebook groups, and messages to approximately 15,000 patients. The source page also records the March 2026 consultation events. Residents can email the project team to suggest other ways to reach local people or request a smaller local meeting.",
  },
];
