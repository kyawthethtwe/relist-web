import Image from "next/image";
import { Lock, ShieldCheck, UserRound } from "lucide-react";
import { RelistMark } from "@/components/brand/RelistLogo";

const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: "Buyer protection guarantee",
    description: "Not as described? Full refund, shipping included, no argument.",
  },
  {
    icon: UserRound,
    title: "Verified identity",
    description: "Government ID and phone checks, so you know who you're meeting.",
  },
  {
    icon: Lock,
    title: "Escrow payments",
    description: "Money only moves when both sides confirm the handover.",
  },
];

const STATS = [
  { value: "50k", unit: "kg", label: "CO₂ prevented" },
  { value: "2.4M", unit: "L", label: "Water saved" },
  { value: "$8.1M", unit: null, label: "Paid to sellers" },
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
            <div className="absolute -bottom-[22px] left-2 w-[288px] rounded-[16px] bg-white p-5 px-[22px] shadow-[0_14px_38px_rgba(27,28,33,0.16)] lg:-left-7">
              <div className="text-[15px] font-medium leading-[1.5]">
                &ldquo;I was nervous buying online. The verified badge and escrow made it a
                non-event.&rdquo;
              </div>
              <div className="flex items-center gap-[9px] pt-3.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-extrabold text-lime">
                  JM
                </div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                  Jamie M. · bought a camera
                </div>
              </div>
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
              <div className="text-2xl font-black leading-none tracking-[-0.035em] text-ink lg:text-[30px]">
                1.4M items given a second life
              </div>
              <div className="text-[15px] text-olive">
                Every relisted thing is one that didn&apos;t get made twice.
              </div>
            </div>
          </div>

          {/* Three abreast on the design's desktop; wraps rather than overflowing on small screens. */}
          <div className="flex flex-wrap gap-x-6 gap-y-5 lg:flex-none lg:flex-nowrap lg:gap-[46px]">
            {STATS.map((stat, i) => (
              <div key={stat.label} className="flex gap-x-6 lg:gap-[46px]">
                {i > 0 && <div className="hidden w-px bg-ink/20 lg:block" />}
                <div className="flex flex-col gap-1">
                  <div className="text-[28px] font-black leading-none tracking-[-0.035em] text-ink lg:text-[34px]">
                    {stat.value}
                    {stat.unit && <span className="text-xl">&thinsp;{stat.unit}</span>}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-olive">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default TrustEco;
