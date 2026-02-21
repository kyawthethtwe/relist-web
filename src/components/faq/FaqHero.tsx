"use client";

import type React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import MainPadding from "../theme/MainPadding";

function Hero() {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q");

  // Set search input to match URL query parameter when component mounts
  useEffect(() => {
    if (query) {
      setSearchQuery(query);
    }
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/faq?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    router.push("/faq");
  };

  return (
    <section className="page-shell">
      <MainPadding>
        <div className="page-card overflow-hidden text-center">
          <div className="bg-gradient-to-r from-sky-100/80 via-emerald-50 to-amber-50 px-5 py-10 md:px-8 md:py-12">
            <p className="page-kicker mb-2">Help Center</p>
            <h1 className="page-title mb-3">Frequently Asked Questions</h1>
            <p className="mx-auto mb-8 max-w-3xl text-base leading-relaxed text-slate-600 md:text-lg">
              Find answers to common questions about buying, selling, and using our platform.
            </p>

            <form onSubmit={handleSearch} className="relative mx-auto max-w-xl">
              <Input
                type="text"
                placeholder="Search for questions..."
                className="h-12 rounded-full border-slate-200 bg-white pl-10 pr-24 text-base shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search FAQs"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-24 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}

              <Button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full shadow-none"
                disabled={!searchQuery.trim()}
              >
                Search
              </Button>
            </form>
          </div>
        </div>
      </MainPadding>
    </section>
  );
}

export default function FaqHero() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Hero />
    </Suspense>
  );
}
