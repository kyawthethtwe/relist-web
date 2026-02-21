"use client";
import React, { useState } from "react";
import { Camera, DollarSign, Package, Search, MessageSquare, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const ProcessSection = () => {
  const [activeTab, setActiveTab] = useState<"seller" | "buyer">("seller");

  return (
    <section className="relative overflow-hidden bg-slate-900 py-24 text-white">
      {/* Background decorative elements */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-full overflow-hidden opacity-20">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary blur-[100px]"></div>
        <div className="absolute bottom-0 left-20 h-72 w-72 rounded-full bg-secondary blur-[80px]"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-secondary">
            How it Works
          </span>
          <h2 className="mb-6 mt-3 text-3xl font-bold md:text-5xl">Simple, Safe, Sustainable.</h2>

          <div className="mt-8 flex justify-center">
            <div className="inline-flex rounded-full bg-slate-800 p-1">
              <button
                onClick={() => setActiveTab("seller")}
                className={`rounded-full px-8 py-3 text-sm font-bold transition-all duration-200 ${
                  activeTab === "seller"
                    ? "bg-accent text-white shadow-lg"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                For Sellers
              </button>
              <button
                onClick={() => setActiveTab("buyer")}
                className={`rounded-full px-8 py-3 text-sm font-bold transition-all duration-200 ${
                  activeTab === "buyer"
                    ? "bg-primary text-white shadow-lg"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                For Buyers
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid gap-8 md:grid-cols-3 md:gap-12"
          >
            {activeTab === "seller" ? (
              <>
                <StepCard
                  number="01"
                  icon={<Camera className="h-8 w-8 text-accent" />}
                  title="Snap a Photo"
                  description="Take a few clear photos of your item. Our AI helps auto-fill details to save you time."
                />
                <StepCard
                  number="02"
                  icon={<DollarSign className="h-8 w-8 text-accent" />}
                  title="Set a Price"
                  description="Choose your price or accept offers. We give you real-time pricing data to sell faster."
                />
                <StepCard
                  number="03"
                  icon={<Package className="h-8 w-8 text-accent" />}
                  title="Ship or Meet"
                  description="Use our prepaid shipping labels or meet locally in safe, designated public zones."
                />
              </>
            ) : (
              <>
                <StepCard
                  number="01"
                  icon={<Search className="h-8 w-8 text-primary" />}
                  title="Search & Filter"
                  description="Find unique treasures by category, distance, price, or condition using advanced filters."
                />
                <StepCard
                  number="02"
                  icon={<MessageSquare className="h-8 w-8 text-primary" />}
                  title="Chat & Negotiate"
                  description="Chat instantly with verified sellers. Make an offer and agree on a price securely."
                />
                <StepCard
                  number="03"
                  icon={<ShieldCheck className="h-8 w-8 text-primary" />}
                  title="Secure Payment"
                  description="Funds are held in escrow until you receive the item and confirm it matches the description."
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

const StepCard: React.FC<{
  number: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ number, icon, title, description }) => (
  <div className="group relative rounded-3xl border border-slate-700 bg-slate-800/50 p-8 backdrop-blur transition-all duration-300 hover:bg-slate-800">
    <div className="absolute right-8 top-6 select-none text-6xl font-black text-slate-700/50 transition-colors group-hover:text-slate-700">
      {number}
    </div>
    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 shadow-lg transition-transform duration-300 group-hover:scale-110">
      {icon}
    </div>
    <h3 className="mb-3 text-xl font-bold">{title}</h3>
    <p className="leading-relaxed text-slate-400">{description}</p>
  </div>
);

export default ProcessSection;
