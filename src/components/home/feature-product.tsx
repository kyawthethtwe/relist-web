"use client";
import ProductCard from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { useGetProducts } from "@/services/queries/productQueries";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Loading } from "../theme/Loading";
import MainPadding from "../theme/MainPadding";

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

const FeaturedProducts: React.FC = () => {
  const router = useRouter();
  const { data, isLoading, error } = useGetProducts();
  // Take just the first 4 products for the featured section
  const featuredProducts = data?.products?.slice(0, 4) || [];

  if (isLoading) {
    return (
      <div className="py-12">
        <MainPadding>
          <h2 className="mb-8 text-2xl font-bold lg:text-3xl 2xl:text-4xl">Featured Products</h2>
          <div className="flex min-h-[400px] w-full items-center justify-center gap-10">
            <Loading />
          </div>
        </MainPadding>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12">
        <MainPadding>
          <h2 className="mb-8 text-2xl font-bold lg:text-3xl 2xl:text-4xl">Featured Products</h2>
          <div className="py-12 text-center text-gray-500">Unable to load featured products</div>
        </MainPadding>
      </div>
    );
  }

  return (
    <div className="py-12">
      <MainPadding>
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold lg:text-3xl 2xl:text-4xl">Featured Products</h2>
          <Button
            variant="ghost"
            className="group flex items-center gap-1 text-primary hover:bg-inherit hover:text-primary-light1 hover:underline"
            onClick={() => router.push("/products")}
          >
            View All
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        <motion.div
          className="grid w-full grid-cols-2 gap-1 sm:gap-2 md:grid-cols-3 md:gap-5 xl:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {featuredProducts.map((product) => (
            <motion.div key={product.id} variants={itemVariants}>
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>
      </MainPadding>
    </div>
  );
};

export default FeaturedProducts;
