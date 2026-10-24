import Image from "next/image";
import { LifeBuoy, Lock, ShieldCheck } from "lucide-react";
import { RelistMark } from "@/components/brand/RelistLogo";

// Only what the platform actually does: there is no ID verification, escrow
// or dispute system, and no measured impact figures to show.
const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: "Cancel or return",
    description:
      "Cancel from Purchases until your order is dispatched, or return it within 7 days of delivery, for a full refund to your card.",
  },
  {
    icon: Lock,
    title: "Secure card payments",
    description: "Payments run through Stripe. Relist never sees or stores your card number.",
  },
  {
    icon: LifeBuoy,
    title: "A real team behind it",
    description: "Problem with an order? Our support team reviews it and can refund you.",
  },
];

export const TrustEco = () => {
  return (
    <>
      <section id="trust" className="shell py-20 lg:py-[84px]">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-[60px]">
          <div className="flex flex-col gap-[30px]">
            <div className="flex flex-col gap-3.5">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
                Trust &amp; safety
              </div>
              <h2 className="max-w-[420px] text-4xl leading-[0.95] tracking-[-0.04em] lg:text-[46px]">
                Nobody gets ghosted.
              </h2>
              <p className="max-w-[430px] text-[16.5px] leading-[1.55] text-ink-muted">
                Safety isn&apos;t a policy page here — it&apos;s built into every step of the
                transaction.
              </p>
            </div>

            <div className="flex flex-col gap-0.5">
              {GUARANTEES.map((item, i) => (
                <div
                  key={item.title}
                  className={`flex gap-4 border-t border-line py-5 ${
                    i === GUARANTEES.length - 1 ? "border-b" : ""
                  }`}
                >
                  <item.icon
                    className="mt-0.5 h-[21px] w-[21px] flex-none text-lime-deep"
                    strokeWidth={1.9}
                  />
                  <div className="flex flex-col gap-1">
                    <div className="text-[16.5px] font-bold tracking-[-0.015em]">{item.title}</div>
                    <div className="text-[14.5px] leading-[1.5] text-ink-muted">
                      {item.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative h-[380px] overflow-hidden rounded-[22px] bg-mist lg:h-[470px]">
              <Image
                src="/brand/home/trust-handover.webp"
                alt="Handing over a sold item"
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full-bleed lime panel. Every value on it is Ink or the olive tint. */}
      <section className="bg-lime">
        <div className="shell flex flex-col gap-10 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-[18px]">
            <RelistMark size={42} tone="on-lime" />
            <div className="flex flex-col gap-[3px]">
              {/* No impact figures until the platform actually measures them */}
              <div className="text-2xl font-black leading-none tracking-[-0.035em] text-ink lg:text-[30px]">
                Give things a second life
              </div>
              <div className="text-[15px] text-olive">
                Every relisted thing is one that didn&apos;t get made twice.
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default TrustEco;
