import { ShieldCheck, UserCheck, RefreshCw, Leaf } from "lucide-react";
import Image from "next/image";
import MainPadding from "../theme/MainPadding";

export const TrustEco = () => {
  return (
    <>
      {/* Trust Section */}
      <section className="py-20 bg-white">
        <MainPadding>
          <div className="bg-blue-50/50 rounded-[3rem] p-8 md:p-16 border border-blue-100">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                  Buy & Sell with{" "}
                  <span className="text-primary">Total Confidence.</span>
                </h2>
                <p className="text-slate-600 text-lg mb-8 leading-relaxed">
                  We've built a marketplace where safety isn't an afterthought.
                  From identity verification to secure payments, we've got your
                  back.
                </p>
                <ul className="space-y-6">
                  <li className="flex items-start">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-4 text-primary">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg">
                        Buyer Protection Guarantee
                      </h4>
                      <p className="text-slate-500">
                        Item not as described? Get a full refund, including
                        shipping.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-4 text-primary">
                      <UserCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg">
                        Verified Identity
                      </h4>
                      <p className="text-slate-500">
                        We verify IDs and phone numbers so you know who you're
                        dealing with.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-4 text-primary">
                      <RefreshCw className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg">
                        Secure Escrow Payments
                      </h4>
                      <p className="text-slate-500">
                        Money is only released when both parties are happy.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="relative flex justify-center">
                <div className="relative w-full max-w-md aspect-square">
                  <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl transform md:rotate-3 hover:rotate-0 transition-all duration-500 border-8 border-white">
                    <Image
                      src="/privacy.jpg"
                      alt="Safe exchange"
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="absolute -bottom-6 -left-0 md:-left-6 bg-white p-6 rounded-2xl shadow-xl max-w-xs border border-slate-50 z-10">
                  <p className="text-slate-800 font-medium italic">
                    "I was nervous about buying online, but the verified seller
                    badge gave me peace of mind. Smooth transaction!"
                  </p>
                  <div className="flex items-center mt-4 space-x-2">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs">
                      JM
                    </div>
                    <span className="text-sm text-slate-500">
                      Jamie M., Bought a Camera
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MainPadding>
      </section>

      {/* Eco Impact Section */}
      <section className="py-12 bg-emerald-900 text-emerald-50">
        <MainPadding>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-emerald-800 rounded-full">
                <Leaf className="h-8 w-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">
                  10,000+ Items Saved
                </h3>
                <p className="text-emerald-200">
                  Join our community in saving the planet, one transaction at a
                  time.
                </p>
              </div>
            </div>

            <div className="flex space-x-8 text-center">
              <div>
                <div className="text-3xl font-bold text-white mb-1">50k kg</div>
                <div className="text-xs uppercase tracking-wider text-emerald-400">
                  CO2 Prevented
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">2.4M L</div>
                <div className="text-xs uppercase tracking-wider text-emerald-400">
                  Water Saved
                </div>
              </div>
            </div>
          </div>
        </MainPadding>
      </section>
    </>
  );
};

export default TrustEco;
