"use client";

import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import Link from "next/link";
import MainPadding from "../theme/MainPadding";
import { useGetCategories } from "@/services/queries/categoryQueries";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { data: categories } = useGetCategories();

  const featuredCategories = categories?.slice(0, 3) ?? [];

  return (
    <footer className="border-t border-slate-200 bg-slate-950 pb-8 pt-16 text-white">
      <MainPadding>
        <div className="mb-12 grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-4">
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
            <Link href="/" className="group mb-6 flex items-center">
              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-primary shadow-lg transition-transform group-hover:scale-110">
                <span className="text-xl font-bold text-white">R</span>
              </div>
              <span className="text-2xl font-bold tracking-tight">ReVibe</span>
            </Link>
            <p className="mb-8 max-w-xs text-sm leading-relaxed text-slate-400">
              Buy and sell pre-loved items securely while reducing waste and extending product life
              cycles.
            </p>
            <div className="flex space-x-5">
              <a className="text-slate-400 transition-colors hover:text-white" href="#">
                <Facebook className="h-5 w-5" />
              </a>
              <a className="text-slate-400 transition-colors hover:text-white" href="#">
                <Twitter className="h-5 w-5" />
              </a>
              <a className="text-slate-400 transition-colors hover:text-white" href="#">
                <Instagram className="h-5 w-5" />
              </a>
              <a className="text-slate-400 transition-colors hover:text-white" href="#">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-6 text-lg font-bold">Marketplace</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li>
                <Link className="transition-colors hover:text-white" href="/products">
                  Browse All
                </Link>
              </li>
              {featuredCategories.length > 0 ? (
                featuredCategories.map((category) => (
                  <li key={category.id}>
                    <Link
                      className="transition-colors hover:text-white"
                      href={`/products?category=${category.slug}`}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link
                      className="transition-colors hover:text-white"
                      href="/products?category=electronics"
                    >
                      Electronics
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="transition-colors hover:text-white"
                      href="/products?category=fashion"
                    >
                      Fashion
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="transition-colors hover:text-white"
                      href="/products?category=furniture"
                    >
                      Home & Living
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-lg font-bold">Support</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li>
                <Link className="transition-colors hover:text-white" href="/faq">
                  Help Center
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" href="/contact">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" href="/shipping">
                  Shipping Info
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-lg font-bold">Company</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li>
                <Link className="transition-colors hover:text-white" href="/policy">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" href="/policy">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-white" href="/cookiepolicy">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between border-t border-slate-800 pt-8 text-sm text-slate-500 md:flex-row">
          <p>&copy; {currentYear} ReVibe Market. All rights reserved.</p>
        </div>
      </MainPadding>
    </footer>
  );
};

export default Footer;
