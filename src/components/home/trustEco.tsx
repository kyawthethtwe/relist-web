import { ShieldCheck, UserCheck, RefreshCw, Leaf } from "lucide-react";
import Image from "next/image";
import MainPadding from "../theme/MainPadding";

export const TrustEco = () => {
  return (
    <>
      {/* Trust Section */}
      <section className="bg-white py-20">
        <MainPadding>
          <div className="rounded-[3rem] border border-blue-100 bg-blue-50/50 p-8 md:p-16">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div>
                <h2 className="mb-6 text-3xl font-bold text-slate-900 md:text-4xl">
                  Buy & Sell with <span className="text-primary">Total Confidence.</span>
                </h2>
                <p className="mb-8 text-lg leading-relaxed text-slate-600">
                  We&apos;ve built a marketplace where safety isn&apos;t an afterthought. From
                  identity verification to secure payments, we&apos;ve got your back.
                </p>
                <ul className="space-y-6">
                  <li className="flex items-start">
                    <div className="mr-4 rounded-lg bg-white p-2 text-primary shadow-sm">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">
                        Buyer Protection Guarantee
                      </h4>
                      <p className="text-slate-500">
                        Item not as described? Get a full refund, including shipping.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="mr-4 rounded-lg bg-white p-2 text-primary shadow-sm">
                      <UserCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">Verified Identity</h4>
                      <p className="text-slate-500">
                        We verify IDs and phone numbers so you know who you&apos;re dealing with.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="mr-4 rounded-lg bg-white p-2 text-primary shadow-sm">
                      <RefreshCw className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">Secure Escrow Payments</h4>
                      <p className="text-slate-500">
                        Money is only released when both parties are happy.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="relative flex justify-center">
                <div className="relative aspect-square w-full max-w-md">
                  <div className="relative h-full w-full transform overflow-hidden rounded-3xl border-8 border-white shadow-2xl transition-all duration-500 hover:rotate-0 md:rotate-3">
                    <Image src="/privacy.jpg" alt="Safe exchange" fill className="object-cover" />
                  </div>
                </div>

                <div className="absolute -bottom-6 -left-0 z-10 max-w-xs rounded-2xl border border-slate-50 bg-white p-6 shadow-xl md:-left-6">
                  <p className="font-medium italic text-slate-800">
                    &ldquo;I was nervous about buying online, but the verified seller badge gave me
                    peace of mind. Smooth transaction!&rdquo;
                  </p>
                  <div className="mt-4 flex items-center space-x-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                      JM
                    </div>
                    <span className="text-sm text-slate-500">Jamie M., Bought a Camera</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MainPadding>
      </section>

      {/* Eco Impact Section */}
      <section className="bg-emerald-900 py-12 text-emerald-50">
        <MainPadding>
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
            <div className="flex items-center space-x-4">
              <div className="rounded-full bg-emerald-800 p-4">
                <Leaf className="h-8 w-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">10,000+ Items Saved</h3>
                <p className="text-emerald-200">
                  Join our community in saving the planet, one transaction at a time.
                </p>
              </div>
            </div>

            <div className="flex space-x-8 text-center">
              <div>
                <div className="mb-1 text-3xl font-bold text-white">50k kg</div>
                <div className="text-xs uppercase tracking-wider text-emerald-400">
                  CO2 Prevented
                </div>
              </div>
              <div>
                <div className="mb-1 text-3xl font-bold text-white">2.4M L</div>
                <div className="text-xs uppercase tracking-wider text-emerald-400">Water Saved</div>
              </div>
            </div>
          </div>
        </MainPadding>
      </section>
    </>
  );
};

export default TrustEco;
