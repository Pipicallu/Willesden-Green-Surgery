import type { Meta, StoryObj } from "@storybook/react-vite";
import ReferralSection, { type ReferralSectionProps } from "@/components/organisms/ReferralSection";

const meta = {
  title: "Storyblok sections/ReferralSection",
  component: ReferralSection,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "A fixed introduction-and-referral composition with an optional native eligibility disclosure and a contact list. It stacks on mobile. The dark background and readable foreground colours belong to the section. Example destinations and contacts are illustrative." } },
  },
} satisfies Meta<ReferralSectionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "NHS referrals",
    title: "Start with your GP.",
    subtitle: "Your GP can discuss whether this service is suitable for you and explain how to be referred.",
    body: <p>Read the service information and contact the practice if you need help understanding the next steps.</p>,
    eligibilityTitle: "Before requesting a referral",
    eligibility: <ul><li>Check the service’s eligibility information.</li><li>Discuss your questions with your GP.</li><li>Read the information for your appointment.</li></ul>,
    resourceTitle: "Referral information",
    resourceDescription: "Find the referral form and the information needed to complete it.",
    action: { label: "View referral resources", link: "https://example.com/referrals" },
    contacts: [
      { id: "referral-email", label: "Referral queries", value: "referrals@example.com", kind: "email", link: "mailto:referrals@example.com" },
      { id: "referral-phone", label: "Contact reception", value: "020 0000 0000", kind: "phone", link: "tel:02000000000" },
    ],
  },
};

export const WithoutOptionalFields: Story = {
  args: {
    title: "Referral information",
    resourceTitle: "Referral form",
    action: { label: "View the referral form", link: "https://example.com/referral-form.pdf" },
  },
};

export const WithInlineLinks: Story = {
  args: {
    ...Default.args,
    body: <><p>Read the <a href="https://example.com/patient-information">patient information</a> before contacting the practice.</p><p>Let us know if you need information in another format.</p></>,
    eligibility: <p>Review the <a href="https://example.com/eligibility">eligibility information</a> and speak to your GP about your questions.</p>,
  },
};

export const WithLongContactDetails: Story = {
  args: {
    ...Default.args,
    action: { label: "Read the full referral guidance and download the application form", link: "https://example.com/referrals" },
    contacts: [{ id: "long-email", label: "Community service referral and appointment enquiries", value: "community-service-referral-and-appointment-enquiries@example.com", kind: "email", link: "mailto:community-service-referral-and-appointment-enquiries@example.com" }],
  },
};

export const DraftWithoutAction: Story = {
  args: { title: "Referral information", resourceTitle: "Referral resources" },
};
