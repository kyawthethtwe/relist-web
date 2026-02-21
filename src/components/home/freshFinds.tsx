"use client";
import ProductCard from "@/components/products/product-card";
import { useGetProducts } from "@/services/queries/productQueries";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Loading } from "../theme/Loading";
import MainPadding from "../theme/MainPadding";
import Link from "next/link";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

const FreshFinds = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetProducts();

  // Take just the first 4 products for the featured section
  const recentProducts = data?.products?.slice(0, 4) || [];

  if (isLoading) {
    return (
      <section className="bg-slate-50 py-20">
        <MainPadding>
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">Fresh Finds</h2>
              <p className="mt-2 text-slate-500">Just listed in your neighborhood.</p>
            </div>
          </div>
          <div className="flex min-h-[400px] w-full items-center justify-center">
            <Loading />
          </div>
        </MainPadding>
      </section>
    );
  }

  if (error) {
    return null; // Silently fail or show error
  }

  return (
    <section className="bg-slate-50 py-20">
      <MainPadding>
        <div className="mb-12 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">Fresh Finds</h2>
            <p className="mt-2 text-slate-500">Just listed in your neighborhood.</p>
          </div>
          <Link
            href="/products"
            className="hidden items-center gap-1 font-bold text-primary hover:underline md:flex"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <motion.div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {recentProducts.map((product) => (
            <motion.div key={product.id} variants={itemVariants}>
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>

        {/* Mobile View All Button */}
        <div className="mt-8 text-center md:hidden">
          <Link
            href="/products"
            className="inline-block w-full rounded-full border-2 border-primary px-8 py-3 text-center font-bold text-primary transition-all hover:bg-primary hover:text-white"
          >
            View All Items
          </Link>
        </div>
      </MainPadding>
    </section>
  );
};

export default FreshFinds;
