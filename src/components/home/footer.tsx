"use client";
import { Facebook, Twitter, Instagram, Youtube, Mail, Heart } from 'lucide-react';
import Link from 'next/link';
import MainPadding from '../theme/MainPadding';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <MainPadding>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div className="col-span-1 sm:col-span-2 md:col-span-1">
             <Link href="/" className="flex items-center mb-6 group">
                <div className="w-10 h-10 bg-gradient-to-br from-secondary to-primary rounded-xl flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 transition-transform">
                    <span className="text-white font-bold text-xl">S</span>
                </div>
                <span className="font-bold text-2xl tracking-tight">SHE</span>
             </Link>
             <p className="text-slate-400 text-sm mb-8 leading-relaxed max-w-xs">
                 The safest, fastest way to buy and sell pre-loved items locally. Join the circular economy revolution today.
             </p>
             <div className="flex space-x-5">
                 <a href="#" className="text-slate-400 hover:text-white transition-colors transform hover:scale-110"><Facebook className="h-5 w-5" /></a>
                 <a href="#" className="text-slate-400 hover:text-white transition-colors transform hover:scale-110"><Twitter className="h-5 w-5" /></a>
                 <a href="#" className="text-slate-400 hover:text-white transition-colors transform hover:scale-110"><Instagram className="h-5 w-5" /></a>
                 <a href="#" className="text-slate-400 hover:text-white transition-colors transform hover:scale-110"><Youtube className="h-5 w-5" /></a>
             </div>
          </div>
          
          {/* Marketplace Column */}
          <div>
            <h4 className="font-bold text-lg mb-6">Marketplace</h4>
            <ul className="space-y-4 text-sm text-slate-400">
                <li><Link href="/products" className="hover:text-white transition-colors">Browse All</Link></li>
                <li><Link href="/products?category=electronics" className="hover:text-white transition-colors">Electronics</Link></li>
                <li><Link href="/products?category=fashion" className="hover:text-white transition-colors">Fashion</Link></li>
                <li><Link href="/products?category=furniture" className="hover:text-white transition-colors">Home & Living</Link></li>
            </ul>
          </div>

           {/* Support Column */}
           <div>
            <h4 className="font-bold text-lg mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-slate-400">
                <li><Link href="/faq" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="/shipping" className="hover:text-white transition-colors">Shipping Info</Link></li>
                {/* <li><Link href="/policy" className="hover:text-white transition-colors">Returns & Refunds</Link></li> */}
            </ul>
          </div>
          
           {/* Company Column */}
           <div>
            <h4 className="font-bold text-lg mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-slate-400">
                {/* <li><Link href="/about" className="hover:text-white transition-colors">Our Story</Link></li> */}
                <li><Link href="/policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/policy" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/cookiepolicy" className="hover:text-white transition-colors">Cookie Policy</Link></li>
                {/* <li className="pt-2">
                    <a 
                        href="mailto:hello@she.com" 
                        className="inline-flex items-center space-x-2 text-primary hover:text-primary-light transition-colors font-medium"
                    >
                        <Mail className="w-4 h-4" />
                        <span>hello@she.com</span>
                    </a>
                </li> */}
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
            <p>&copy; {currentYear} SHE Market Inc. All rights reserved.</p>
            {/* <p className="mt-4 md:mt-0 flex items-center">
                Made with <Heart className="h-4 w-4 text-red-500 mx-1 fill-current" /> for a greener planet.
            </p> */}
        </div>
      </MainPadding>
    </footer>
  );
};

export default Footer;
