"use client";

import ProductCard from "@/components/products/product-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useGetProducts } from "@/services/queries/productQueries";
import { AnimatePresence, motion } from "framer-motion";
import { ListFilter } from "lucide-react";
import { useMemo, useState } from "react";
import { Loading } from "../theme/Loading";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3 },
  },
};

const EmptyState = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-slate-50/80 px-6 py-12 text-center"
  >
    <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
      <ListFilter className="h-7 w-7 text-sky-600" />
    </div>
    <h3 className="text-lg font-bold text-slate-900 md:text-xl">No items found</h3>
    <p className="mt-2 text-sm text-slate-600 md:text-base">
      No products match the selected category in this trending selection.
    </p>
  </motion.div>
);

const TrendingItems = () => {
  const { data, isLoading } = useGetProducts();
  const [selectedCategory, setSelectedCategory] = useState("All");

  const trendingProducts = useMemo(() => data?.products?.slice(0, 6) || [], [data?.products]);

  const productCategories = useMemo(() => {
    if (!trendingProducts.length) {
      return ["All"];
    }

    return [
      "All",
      ...new Set(trendingProducts.map((product) => product.category?.name ?? "Uncategorized")),
    ];
  }, [trendingProducts]);

  const filteredItems =
    selectedCategory === "All"
      ? trendingProducts
      : trendingProducts.filter(
          (item) => (item.category?.name ?? "Uncategorized") === selectedCategory
        );

  if (isLoading) {
    return (
      <section className="py-12">
        <div className="mb-6">
          <p className="page-kicker">Discover</p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            Trending Now
          </h2>
        </div>
        <div className="page-card flex h-[320px] items-center justify-center p-6">
          <Loading />
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="mb-6 text-center">
        <p className="page-kicker">Discover</p>
        <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
          Trending Now
        </h2>
      </div>

      <div className="mb-6 w-full overflow-x-auto pb-1">
        <Tabs
          value={selectedCategory}
          onValueChange={setSelectedCategory}
          className="w-full min-w-max"
        >
          <TabsList
            className={cn(
              "flex w-full",
              productCategories.length > 5 ? "justify-start" : "justify-center"
            )}
          >
            {productCategories.map((category) => (
              <TabsTrigger key={category} value={category}>
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <motion.div
        layout
        className="grid w-full grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        <AnimatePresence mode="wait">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: 20 }}
              >
                <ProductCard product={item} />
              </motion.div>
            ))
          ) : (
            <EmptyState />
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};

export default TrendingItems;
