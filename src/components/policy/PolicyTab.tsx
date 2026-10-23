"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { policyData } from "@/data/PolicyData";
import { motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import MainPadding from "../theme/MainPadding";

function PolicyTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  // The URL is the source of truth, so links like /policy?tab=refunds open
  // the right tab. Copying it into state from an effect never took effect.
  const activeTab =
    tabParam && policyData.some((policy) => policy.id === tabParam) ? tabParam : policyData[0].id;

  const onTabChange = (nextTab: string) => {
    const nextSearchParams = new URLSearchParams(searchParams.toString());
    nextSearchParams.set("tab", nextTab);
    router.replace(`${pathname}?${nextSearchParams.toString()}`, { scroll: false });
  };

  const renderPolicyContent = (content: string | string[]) => {
    if (Array.isArray(content)) {
      const [intro, ...items] = content;

      return (
        <div className="space-y-3">
          {intro && <p className="text-ink-soft">{intro}</p>}
          {items.length > 0 && (
            <ul className="list-disc space-y-2 pl-6 text-ink-soft">
              {items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      );
    }

    return <p className="text-ink-soft">{content}</p>;
  };

  return (
    <section className="pt-2">
      <MainPadding>
        <Tabs className="space-y-4 md:space-y-5" onValueChange={onTabChange} value={activeTab}>
          <div className="page-card overflow-x-auto">
            <TabsList className="h-auto min-w-full justify-start gap-2 bg-transparent p-3">
              {policyData.map((policy) => (
                <TabsTrigger
                  className="rounded-xl border border-transparent px-3 py-2 text-xs font-semibold text-ink-soft data-[state=active]:border-line data-[state=active]:bg-white data-[state=active]:text-ink data-[state=active]:shadow-sm md:px-4 md:text-sm"
                  key={policy.id}
                  value={policy.id}
                >
                  {policy.title}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {policyData.map((policy) => (
            <TabsContent key={policy.id} value={policy.id}>
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="page-card p-5 md:p-8"
                initial={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.22 }}
              >
                <div className="mb-6 border-b border-line pb-5 md:mb-8 md:pb-6">
                  <p className="page-kicker mb-2">Policy Detail</p>
                  <h2 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
                    {policy.title}
                  </h2>
                  <p className="mt-2 text-sm text-ink-soft md:text-base">{policy.description}</p>
                </div>

                <div className="space-y-6 md:space-y-8">
                  {policy.sections.map((section, sectionIndex) => (
                    <section key={sectionIndex}>
                      <h3 className="mb-4 text-xl font-bold text-ink md:text-2xl">
                        {section.title}
                      </h3>

                      <Accordion className="space-y-3" collapsible type="single">
                        {section.content.map((item, itemIndex) => (
                          <AccordionItem
                            className="overflow-hidden rounded-xl border border-line bg-paper/60 px-4 md:px-6"
                            key={itemIndex}
                            value={`${policy.id}-${sectionIndex}-${itemIndex}`}
                          >
                            <AccordionTrigger className="py-4 text-left text-sm font-semibold leading-normal text-ink md:text-base">
                              {item.heading}
                            </AccordionTrigger>
                            <AccordionContent className="pb-5 text-sm leading-relaxed md:text-base">
                              {renderPolicyContent(item.text)}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </section>
                  ))}
                </div>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </MainPadding>
    </section>
  );
}

export default function PolicyTab() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[280px] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-primary" />
        </div>
      }
    >
      <PolicyTabs />
    </Suspense>
  );
}
