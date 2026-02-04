"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShoppingBag,
  DollarSign,
  Star,
  CheckCircle,
} from "lucide-react";

const HeroV2 = () => {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary/5 to-white pt-10 pb-16 lg:pt-20 lg:pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white border border-emerald-100 shadow-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-secondary mr-2 animate-pulse"></span>
              <span className="text-sm font-semibold text-emerald-800 tracking-wide uppercase">
                The Sustainable Choice
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-dark mb-6 leading-[1.1]">
              Turn Clutter <br className="hidden lg:block" />
              into{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">
                Cash.
              </span>
              <br />
              Find Hidden{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-red-500">
                Gems.
              </span>
            </h1>

            <p className="mt-4 text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 mb-10 leading-relaxed">
              Join the community of 10,000+ verified users buying, selling, and
              exchanging pre-loved items securely and locally.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              {/* Seller CTA */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center justify-center space-x-2 bg-accent hover:bg-accent/90 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-accent/20"
                onClick={() => router.push("/products")}
              >
                <DollarSign className="h-5 w-5" />
                <span>Start Selling</span>
                <ArrowRight className="h-5 w-5 ml-1 opacity-70 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              {/* Buyer CTA */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/products")}
                className="group flex items-center justify-center space-x-2 bg-white text-dark border-2 border-slate-100 hover:border-primary/30 px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-sm hover:shadow-lg"
              >
                <ShoppingBag className="h-5 w-5 text-primary" />
                <span>Shop Pre-loved</span>
              </motion.button>
            </div>

            <p className="mt-6 text-sm text-slate-500 font-medium flex items-center justify-center lg:justify-start gap-2">
              <CheckCircle className="w-4 h-4 text-secondary" />
              Join 500+ new users today • Money-Back Guarantee
            </p>
          </motion.div>

          {/* Visuals */}
          <div className="relative lg:h-[600px] w-full hidden md:flex items-center justify-center">
            {/* Abstract Background Shapes */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>

            {/* Main Image Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ rotate: 0 }}
              transition={{ duration: 0.5 }}
              className="relative w-[80%] aspect-[4/5] cursor-pointer"
            >
              <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl border-8 border-white transition-transform duration-500">
                <Image
                  src="/sample.jpg"
                  alt="Vintage Collection"
                  fill
                  className="object-cover"
                />
              </div>

              {/* Floating Badge 1: Sold Item */}
              <div className="absolute -bottom-8 -left-8 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center space-x-4 animate-[bounce_3s_infinite]">
                <div className="bg-green-100 p-2 rounded-full">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">
                    Sold
                  </p>
                  <p className="text-slate-900 font-bold text-lg">+$125.00</p>
                </div>
              </div>

              {/* Floating Badge 2: Verified Seller */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute top-10 -right-8 bg-white p-3 rounded-2xl shadow-xl border border-slate-50 flex items-center space-x-3 z-20"
              >
                <div className="relative w-10 h-10">
                  <Image
                    src="/profile.jpg"
                    alt="User"
                    fill
                    className="rounded-full border-2 border-white shadow-sm object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold">
                    Verified Seller
                  </p>
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroV2;
