import { CONTACT_CHANNELS } from "@/components/contact/contact-static";
import { Mail, MapPin } from "lucide-react";

// Only real channels. The design's support-status card, reply-time figures,
// live chat and "seller queue" had nothing behind them and were removed.
const SupportRail = () => (
  <div className="flex flex-col gap-3.5 lg:sticky lg:top-[92px]">
    <div className="overflow-hidden rounded-[18px] border border-line bg-white">
      <h2 className="border-b border-line-soft px-[22px] py-[18px] font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
        Other ways to reach us
      </h2>
      <div className="px-[22px] py-2">
        <div className="flex items-center gap-3 border-b border-line-soft py-4">
          <Mail className="h-[18px] w-[18px] flex-none text-ink" strokeWidth={1.8} />
          <div className="flex flex-1 flex-col gap-0.5">
            <a
              className="text-[14.5px] font-bold hover:text-lime-dark"
              href={`mailto:${CONTACT_CHANNELS.email}`}
            >
              {CONTACT_CHANNELS.email}
            </a>
            <span className="text-[12.5px] text-ink-meta">{CONTACT_CHANNELS.emailNote}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 py-4">
          <MapPin className="h-[18px] w-[18px] flex-none text-ink" strokeWidth={1.8} />
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-[14.5px] font-bold">{CONTACT_CHANNELS.place}</span>
            <span className="text-[12.5px] text-ink-meta">{CONTACT_CHANNELS.placeNote}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default SupportRail;
