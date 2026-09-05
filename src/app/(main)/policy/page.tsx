import PolicyHero from "@/components/policy/PolicyHero";
import PolicySupport from "@/components/policy/PolicySupport";
import PolicyTab from "@/components/policy/PolicyTab";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Policy Center | Relist",
  description:
    "Review Relist terms, privacy, shipping, and refund policies for buyers and sellers.",
};

export default function Policy() {
  return (
    <div className="pb-16">
      <PolicyHero />
      <PolicyTab />
      <PolicySupport />
    </div>
  );
}
