import ContactForm from "@/components/contact/contact-form";
import SupportRail from "@/components/contact/SupportRail";
import { Suspense } from "react";

/**
 * The contact form plus the rail of other ways to reach us. The self-serve
 * panels from the design (tracking, returns, messaging, disputes, live chat)
 * were removed because nothing backs them; see contact-static.ts.
 */
const ContactWorkspace = () => (
  <div className="grid items-start gap-8 pb-20 pt-[22px] lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-10">
    <div className="flex flex-col gap-[34px]">
      <div className="flex flex-col gap-3.5">
        <h1 className="m-0 max-w-[560px] text-balance text-[38px] font-black leading-[0.94] tracking-[-0.05em] md:text-[52px]">
          How can we help?
        </h1>
        <p className="m-0 max-w-[520px] text-pretty text-[17px] leading-[1.55] text-ink-muted">
          Pick a topic and tell us what happened. Our support team replies by email.
        </p>
      </div>

      {/* The form reads its preset topic from the query string, which a
          statically rendered page only has in the browser */}
      <Suspense
        fallback={<div className="min-h-[640px] rounded-[18px] border border-line bg-white" />}
      >
        <ContactForm />
      </Suspense>
    </div>

    <SupportRail />
  </div>
);

export default ContactWorkspace;
