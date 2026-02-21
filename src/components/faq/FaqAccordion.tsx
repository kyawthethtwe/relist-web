"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { faqData } from "@/data/FaqData";
import { CreditCard, Search, Shield, ShoppingCart, Tag, Truck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type React from "react";
import { Suspense, useEffect, useState } from "react";
import MainPadding from "../theme/MainPadding";

const categoryIcons: Record<string, React.ReactNode> = {
  Buying: <ShoppingCart className="h-4 w-4 md:h-5 md:w-5" />,
  Selling: <Tag className="h-4 w-4 md:h-5 md:w-5" />,
  Payments: <CreditCard className="h-4 w-4 md:h-5 md:w-5" />,
  Shipping: <Truck className="h-4 w-4 md:h-5 md:w-5" />,
  "Account & Security": <Shield className="h-4 w-4 md:h-5 md:w-5" />,
};

function FaqAccordion() {
  const [activeTab, setActiveTab] = useState("Buying");
  const [filteredFaqs, setFilteredFaqs] = useState(faqData);
  const [noResults, setNoResults] = useState(false);
  const searchParams = useSearchParams();
  const query = searchParams.get("q");

  useEffect(() => {
    if (!query) {
      setFilteredFaqs(faqData);
      setNoResults(false);
      return;
    }

    const searchTerms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 0);

    const filtered = faqData
      .map((category) => {
        const filteredItems = category.items.filter((item) =>
          searchTerms.some(
            (term) =>
              item.question.toLowerCase().includes(term) || item.answer.toLowerCase().includes(term)
          )
        );

        return {
          ...category,
          items: filteredItems,
        };
      })
      .filter((category) => category.items.length > 0);

    setFilteredFaqs(filtered);
    setNoResults(filtered.length === 0);

    if (filtered.length > 0) {
      setActiveTab(filtered[0].category);
    }
  }, [query]);

  const totalMatches = filteredFaqs.reduce((total, category) => total + category.items.length, 0);

  return (
    <section className="pt-2">
      <MainPadding>
        {query && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 md:text-2xl">
              <Search className="h-5 w-5 text-primary" />
              Results for <span className="text-primary">&quot;{query}&quot;</span>
            </h2>
            <p className="mt-2 text-sm text-slate-600 md:text-base">
              {!noResults
                ? `${totalMatches} result${totalMatches !== 1 ? "s" : ""} found.`
                : "No matching results. Try different keywords or browse categories below."}
            </p>
          </div>
        )}

        {noResults && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center md:p-8">
            <h3 className="text-xl font-black tracking-tight text-slate-900 md:text-2xl">
              No matching FAQs found
            </h3>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
              We couldn&apos;t find answers matching your search. Try different keywords or review
              the categories below.
            </p>
          </div>
        )}

        {!noResults && (
          <Tabs className="w-full space-y-4" onValueChange={setActiveTab} value={activeTab}>
            <div className="page-card overflow-x-auto">
              <TabsList className="h-auto min-w-full justify-start gap-2 bg-transparent p-3">
                {filteredFaqs.map((category) => (
                  <TabsTrigger
                    className="gap-2 px-3 py-2 text-xs md:px-4 md:text-sm"
                    key={category.category}
                    value={category.category}
                  >
                    {categoryIcons[category.category]}
                    {category.category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {filteredFaqs.map((category) => (
              <TabsContent key={category.category} value={category.category}>
                <div className="page-card p-5 md:p-8">
                  <h2 className="mb-6 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                    {categoryIcons[category.category]}
                    {category.category} FAQ
                  </h2>

                  <Accordion className="space-y-3" collapsible type="single">
                    {category.items.map((item, index) => (
                      <AccordionItem
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/60 px-4 md:px-6"
                        key={index}
                        value={`${category.category}-${index}`}
                      >
                        <AccordionTrigger className="py-4 text-left text-sm font-semibold leading-normal text-slate-900 md:text-base">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="pb-5 text-sm leading-relaxed text-slate-600 md:text-base">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </MainPadding>
    </section>
  );
}

export default function FaqAccordions() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[320px] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-primary" />
        </div>
      }
    >
      <FaqAccordion />
    </Suspense>
  );
}
