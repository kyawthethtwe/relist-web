"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
const Hero = () => {
  const router = useRouter();
  return (
    <section className="relative h-[500px] overflow-hidden md:h-[600px]">
      <Image
        src="/bike.jpg"
        alt="Second-hand marketplace"
        fill
        priority
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center text-white"
        >
          <h1 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl lg:text-6xl 2xl:text-7xl">
            Discover Unique Treasures
          </h1>
          <p className="mb-8 text-xl sm:text-2xl lg:text-3xl 2xl:text-4xl">
            Shop sustainable. Shop second-hand.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-primary-light1 sm:text-base lg:text-lg 2xl:text-xl"
            onClick={() => router.push("/products")}
          >
            Start Shopping
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
