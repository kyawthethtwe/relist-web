import ContactForm from "@/components/contact/contact-form";
import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | ReVibe",
  description: "Get in touch with us for any questions or inquiries. We're here to help!",
};

export default function Contact() {
  return (
    <div className="min-h-screen">
      <MainPadding>
        <PageIntro
          kicker="Support"
          title="Contact ReVibe"
          description="Questions, issues, or partnership ideas? Send us a message and our team will respond as quickly as possible."
        />
      </MainPadding>
      <ContactForm showHeader={false} />
    </div>
  );
}
