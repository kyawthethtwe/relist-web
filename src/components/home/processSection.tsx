"use client";
import React, { useState } from 'react';
import { Camera, DollarSign, Package, Search, MessageSquare, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ProcessSection = () => {
  const [activeTab, setActiveTab] = useState<'seller' | 'buyer'>('seller');

  return (
    <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary rounded-full blur-[100px]"></div>
            <div className="absolute bottom-0 left-20 w-72 h-72 bg-secondary rounded-full blur-[80px]"></div>
        </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <span className="text-secondary font-bold tracking-wider uppercase text-sm">How it Works</span>
          <h2 className="text-3xl md:text-5xl font-bold mt-3 mb-6">Simple, Safe, Sustainable.</h2>
          
          <div className="flex justify-center mt-8">
            <div className="bg-slate-800 p-1 rounded-full inline-flex">
              <button
                onClick={() => setActiveTab('seller')}
                className={`px-8 py-3 rounded-full text-sm font-bold transition-all duration-200 ${
                  activeTab === 'seller' 
                    ? 'bg-accent text-white shadow-lg' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                For Sellers
              </button>
              <button
                onClick={() => setActiveTab('buyer')}
                className={`px-8 py-3 rounded-full text-sm font-bold transition-all duration-200 ${
                  activeTab === 'buyer' 
                    ? 'bg-primary text-white shadow-lg' 
                    : 'text-slate-400 hover:text-white'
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
                className="grid md:grid-cols-3 gap-8 md:gap-12"
            >
            {activeTab === 'seller' ? (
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

const StepCard: React.FC<{ number: string; icon: React.ReactNode; title: string; description: string }> = ({ number, icon, title, description }) => (
  <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-8 rounded-3xl relative hover:bg-slate-800 transition-all duration-300 group">
    <div className="absolute top-6 right-8 text-6xl font-black text-slate-700/50 select-none group-hover:text-slate-700 transition-colors">
      {number}
    </div>
    <div className="bg-slate-900 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{description}</p>
  </div>
);

export default ProcessSection;
