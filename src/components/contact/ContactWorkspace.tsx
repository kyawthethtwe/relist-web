"use client";

import ContactForm from "@/components/contact/contact-form";
import SelfServeCards from "@/components/contact/SelfServeCards";
import SupportPanels from "@/components/contact/SupportPanels";
import SupportRail from "@/components/contact/SupportRail";
import type { PanelKey } from "@/components/contact/contact-static";
import { useState } from "react";

/**
 * Owns the panel state, because three different places open panels: the
 * self-serve cards, the rail's Live chat row, and the Track panel's
 * "Message the seller" button.
 */
const ContactWorkspace = () => {
  const [panel, setPanel] = useState<PanelKey | null>(null);

  return (
    <>
      <div className="grid items-start gap-8 pb-20 pt-[22px] lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-10">
        <div className="flex flex-col gap-[34px]">
          <div className="flex flex-col gap-3.5">
            <h1 className="m-0 max-w-[560px] text-balance text-[38px] font-black leading-[0.94] tracking-[-0.05em] md:text-[52px]">
              How can we help?
            </h1>
            <p className="m-0 max-w-[520px] text-pretty text-[17px] leading-[1.55] text-ink-muted">
              Most questions about an order are answered faster below. If you still need us, the
              form routes straight to the right team.
            </p>
          </div>

          <SelfServeCards onOpen={setPanel} />
          <ContactForm />
        </div>

        <SupportRail onOpenChat={() => setPanel("chat")} />
      </div>

      <SupportPanels
        onOpenChange={(open) => !open && setPanel(null)}
        onSwitch={setPanel}
        panel={panel}
      />
    </>
  );
};

export default ContactWorkspace;
