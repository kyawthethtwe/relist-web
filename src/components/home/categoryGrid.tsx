"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { Loading } from "../theme/Loading";
import { Error } from "../theme/Error";
import {
  ArrowRight,
  Smartphone,
  Shirt,
  Sofa,
  Gamepad2,
  Bike,
  BookOpen,
  Watch,
  Camera,
  LayoutGrid,
  Music,
  Tv,
  Car,
  Utensils,
  Dumbbell,
  Briefcase,
} from "lucide-react";

// Icon Mapping
const ICON_MAP: Record<string, React.ElementType> = {
  // Common matches
  electronic: Smartphone,
  phone: Smartphone,
  fashion: Shirt,
  clothing: Shirt,
  apparel: Shirt,
  furniture: Sofa,
  home: Sofa,
  gaming: Gamepad2,
  games: Gamepad2,
  sports: Bike,
  outdoor: Bike,
  books: BookOpen,
  education: BookOpen,
  accessories: Watch,
  jewelry: Watch,
  cameras: Camera,
  photo: Camera,
  music: Music,
  audio: Music,
  tv: Tv,
  video: Tv,
  vehicles: Car,
  automotive: Car,
  kitchen: Utensils,
  food: Utensils,
  fitness: Dumbbell,
  gym: Dumbbell,
  jobs: Briefcase,
  services: Briefcase,
};

// Animation variants for container
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// Animation variants for items
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const CategoriesGrid: React.FC = () => {
  const { data: categories, isLoading, error } = useGetCategories();

  const toSlug = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return <Error message={error.message} />;
  }

  if (!categories || categories.length === 0) {
    return <div className="py-12 text-center text-gray-500">No categories available</div>;
  }

  const getIcon = (name: string) => {
    const key = name.toLowerCase().split(" ")[0]; // Try to match first word
    // Direct match or partial match
    const IconComponent =
      ICON_MAP[key] ||
      ICON_MAP[Object.keys(ICON_MAP).find((k) => name.toLowerCase().includes(k)) || ""] ||
      LayoutGrid;
    return IconComponent;
  };

  return (
    <section className="py-20">
      <div className="mb-12 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-4 text-3xl font-bold text-slate-900 md:text-4xl"
        >
          Explore by Category
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mx-auto max-w-2xl text-lg text-slate-500"
        >
          Find exactly what you&apos;re looking for, from vintage treasures to modern essentials.
        </motion.p>
      </div>

      <motion.div
        className="grid grid-cols-2 gap-6 md:grid-cols-4"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
      >
        {categories.map((category) => {
          const Icon = getIcon(category.name);

          return (
            <motion.div key={category.id} variants={itemVariants}>
              <Link
                href={`/products?category=${category.slug || toSlug(category.name)}`}
                className="block h-full"
              >
                <div className="group relative h-full overflow-hidden rounded-2xl border border-transparent bg-slate-50 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-slate-200 hover:bg-white hover:shadow-xl">
                  {/* Decorative background circle */}
                  <div className="absolute right-0 top-0 -mr-8 -mt-8 h-24 w-24 rounded-full bg-gradient-to-br from-secondary/10 to-primary/5 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100"></div>

                  <div className="relative mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-slate-50 transition-all duration-300 group-hover:text-primary group-hover:ring-4">
                    <Icon
                      className="h-10 w-10 transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.5}
                    />
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 transition-colors group-hover:text-primary">
                    {category.name}
                  </h3>

                  <div className="mt-4 flex translate-y-2 transform justify-center opacity-0 transition-opacity duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <span className="flex items-center text-sm font-semibold text-primary">
                      Browse <ArrowRight className="ml-1 h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
};

export default CategoriesGrid;
