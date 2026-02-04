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
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};
 
const FreshFinds = () => {
  const router = useRouter()
  const { data, isLoading, error } = useGetProducts()
  
  // Take just the first 4 products for the featured section
  const recentProducts = data?.products?.slice(0, 4) || []

  if (isLoading) {
    return (
      <section className="py-20 bg-slate-50">
        <MainPadding>
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Fresh Finds</h2>
              <p className="text-slate-500 mt-2">Just listed in your neighborhood.</p>
            </div>
          </div>
          <div className="w-full min-h-[400px] flex items-center justify-center">
            <Loading />
          </div>
        </MainPadding>
      </section>
    )
  }
  
  if (error) {
    return null; // Silently fail or show error
  }

  return (
    <section className="py-20 bg-slate-50">
      <MainPadding>
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Fresh Finds</h2>
            <p className="text-slate-500 mt-2">Just listed in your neighborhood.</p>
          </div>
          <Link 
            href="/products"
            className="hidden md:flex items-center gap-1 text-primary font-bold hover:underline"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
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
              className="inline-block text-primary font-bold border-2 border-primary px-8 py-3 rounded-full w-full hover:bg-primary hover:text-white transition-all text-center"
            >
                View All Items
            </Link>
        </div>
      </MainPadding>
    </section>
  )
}

export default FreshFinds;
