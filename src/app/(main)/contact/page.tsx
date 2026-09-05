import ContactWorkspace from "@/components/contact/ContactWorkspace";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact us | Relist",
  description:
    "Track an order, start a return, message a seller or open a dispute — or send the support team a message.",
};

export default function ContactPage() {
  return (
    <div className="bg-paper">
      <div className="shell-wide">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 pt-10 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint"
        >
          <Link className="hover:text-ink" href="/faq">
            Support
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink">Contact us</span>
        </nav>

        <ContactWorkspace />
      </div>
    </div>
  );
}
