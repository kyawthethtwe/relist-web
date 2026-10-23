"use client";

import { Facebook, Instagram, Youtube } from "lucide-react";
import Link from "next/link";
import { RelistLogo } from "../brand/RelistLogo";
import { useGetCategories } from "@/services/queries/categoryQueries";

const SOCIALS = [
  { icon: Facebook, label: "Facebook" },
  { icon: Instagram, label: "Instagram" },
  { icon: Youtube, label: "YouTube" },
];

const SUPPORT = [
  { label: "Help center", href: "/faq" },
  { label: "Cancellations & refunds", href: "/policy?tab=refunds" },
  { label: "Shipping", href: "/shipping" },
  { label: "Contact us", href: "/contact" },
];

const COMPANY = [
  { label: "About", href: "/about" },
  { label: "Privacy", href: "/policy?tab=privacy" },
  { label: "Terms", href: "/policy?tab=terms" },
  { label: "Cookies", href: "/policy?tab=cookies" },
];

const linkClass = "text-[14.5px] text-ink-muted transition-colors hover:text-ink";
const headingClass = "font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { data: categories } = useGetCategories();
  const featuredCategories = categories?.slice(0, 3) ?? [];

  return (
    <footer className="border-t border-line bg-white">
      <div className="shell grid gap-12 pb-8 pt-[60px] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-[18px]">
          <Link aria-label="Relist home" href="/">
            <RelistLogo size={28} tone="on-light" />
          </Link>
          <p className="max-w-[260px] text-[14.5px] leading-[1.55] text-ink-muted">
            Buy and sell pre-loved things, safely. Less waste, longer lives, better prices.
          </p>
          <div className="flex gap-2.5">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href="#"
                aria-label={social.label}
                className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-line transition-colors hover:border-ink"
              >
                <social.icon className="h-[15px] w-[15px] text-ink" />
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3.5">
          <div className={headingClass}>Marketplace</div>
          <Link className={linkClass} href="/products">
            Browse all
          </Link>
          {featuredCategories.length > 0
            ? featuredCategories.map((category) => (
                <Link
                  className={linkClass}
                  href={`/products?category=${category.slug}`}
                  key={category.id}
                >
                  {category.name}
                </Link>
              ))
            : ["electronics", "fashion", "furniture"].map((slug) => (
                <Link className={linkClass} href={`/products?category=${slug}`} key={slug}>
                  {slug === "furniture" ? "Home & living" : slug[0].toUpperCase() + slug.slice(1)}
                </Link>
              ))}
        </div>

        <div className="flex flex-col gap-3.5">
          <div className={headingClass}>Support</div>
          {SUPPORT.map((item) => (
            <Link className={linkClass} href={item.href} key={item.label}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3.5">
          <div className={headingClass}>Company</div>
          {COMPANY.map((item) => (
            <Link className={linkClass} href={item.href} key={item.label}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="shell flex flex-col gap-3 border-t border-line-soft pb-10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="font-mono text-[11px] text-ink-faint">&copy; {currentYear} Relist</div>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint">
          Buy · Sell · Repeat
        </div>
      </div>
    </footer>
  );
};

export default Footer;
