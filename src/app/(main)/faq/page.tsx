import ContactSupport from "@/components/faq/ContactSupport";
import FaqAccordions from "@/components/faq/FaqAccordion";
import FaqHero from "@/components/faq/FaqHero";

export const metadata = {
  title: "Frequently Asked Questions - ReVibe",
  description:
    "Find answers to common questions about our platform, buying, selling, payments, shipping, and account security.",
};

export default function Faq() {
  return (
    <div className="flex min-h-screen flex-col">
      <FaqHero />
      <FaqAccordions />
      <ContactSupport />
    </div>
  );
}
