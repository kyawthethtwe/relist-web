"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag, DollarSign, Star, CheckCircle } from "lucide-react";

const HeroSection = () => {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary/5 to-white pb-16 pt-10 lg:pb-24 lg:pt-20">
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <div className="mb-6 inline-flex items-center rounded-full border border-emerald-100 bg-white px-4 py-2 shadow-sm">
              <span className="mr-2 h-2 w-2 animate-pulse rounded-full bg-secondary"></span>
              <span className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
                The Sustainable Choice
              </span>
            </div>

            <h1 className="mb-6 text-5xl font-extrabold leading-[1.1] tracking-tight text-dark md:text-6xl lg:text-7xl">
              Turn Clutter <br className="hidden lg:block" />
              into{" "}
              <span className="bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
                Cash.
              </span>
              <br />
              Find Hidden{" "}
              <span className="bg-gradient-to-r from-accent to-red-500 bg-clip-text text-transparent">
                Gems.
              </span>
            </h1>

            <p className="mx-auto mb-10 mt-4 max-w-2xl text-xl leading-relaxed text-slate-600 lg:mx-0">
              Join the community of 10,000+ verified users buying, selling, and exchanging pre-loved
              items securely and locally.
            </p>

            <div className="flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
              {/* Seller CTA */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center justify-center space-x-2 rounded-full bg-accent px-8 py-4 text-lg font-bold text-white shadow-lg transition-all duration-300 hover:bg-accent/90 hover:shadow-accent/20"
                onClick={() => router.push("/products")}
              >
                <DollarSign className="h-5 w-5" />
                <span>Start Selling</span>
                <ArrowRight className="ml-1 h-5 w-5 opacity-70 transition-transform group-hover:translate-x-1" />
              </motion.button>

              {/* Buyer CTA */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/products")}
                className="group flex items-center justify-center space-x-2 rounded-full border-2 border-slate-100 bg-white px-8 py-4 text-lg font-bold text-dark shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-lg"
              >
                <ShoppingBag className="h-5 w-5 text-primary" />
                <span>Shop Pre-loved</span>
              </motion.button>
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slate-500 lg:justify-start">
              <CheckCircle className="h-4 w-4 text-secondary" />
              Join 500+ new users today • Money-Back Guarantee
            </p>
          </motion.div>

          {/* Visuals */}
          <div className="relative hidden w-full items-center justify-center md:flex lg:h-[600px]">
            {/* Abstract Background Shapes */}
            <div className="absolute right-0 top-0 -mr-20 -mt-20 h-96 w-96 rounded-full bg-secondary/10 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-20 -ml-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>

            {/* Main Image Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ rotate: 0 }}
              transition={{ duration: 0.5 }}
              className="relative aspect-[4/5] w-[80%] cursor-pointer"
            >
              <div className="relative h-full w-full overflow-hidden rounded-3xl border-8 border-white shadow-2xl transition-transform duration-500">
                <Image src="/sample.jpg" alt="Vintage Collection" fill className="object-cover" />
              </div>

              {/* Floating Badge 1: Sold Item */}
              <div className="absolute -bottom-8 -left-8 flex animate-[bounce_3s_infinite] items-center space-x-4 rounded-2xl border border-slate-50 bg-white p-4 shadow-xl">
                <div className="rounded-full bg-green-100 p-2">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Sold</p>
                  <p className="text-lg font-bold text-slate-900">+$125.00</p>
                </div>
              </div>

              {/* Floating Badge 2: Verified Seller */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute -right-8 top-10 z-20 flex items-center space-x-3 rounded-2xl border border-slate-50 bg-white p-3 shadow-xl"
              >
                <div className="relative h-10 w-10">
                  <Image
                    src="/profile.jpg"
                    alt="User"
                    fill
                    className="rounded-full border-2 border-white object-cover shadow-sm"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Verified Seller</p>
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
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

export default HeroSection;
