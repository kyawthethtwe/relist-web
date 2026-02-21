"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useLogout } from "@/services/queries/authQueries";
import { useCartStore } from "@/services/stores/cart";
import { useUserStore } from "@/services/stores/user";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShoppingBag,
  ShoppingCart,
  UserPlus,
  XCircle,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import MainPadding from "../theme/MainPadding";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname.startsWith("/products")) {
      setSearchQuery(searchParams.get("q") || "");
    }
  }, [pathname, searchParams]);

  // Stores
  const cartItems = useCartStore((state) => state.items);
  const cartItemsCount = cartItems.length;
  const { user } = useUserStore();
  const { mutate: logout } = useLogout();
  const wishlistHref = user ? "/dashboard/wishlist" : "/auth/login";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();

    if (!trimmed) {
      if (pathname.startsWith("/products")) {
        const params = new URLSearchParams(searchParams.toString());
        if (params.has("q")) {
          params.delete("q");
          params.delete("page");
          if (params.get("sort") === "relevance") {
            params.delete("sort");
          }
          const query = params.toString();
          router.push(query ? `/products?${query}` : "/products");
        }
      }
      return;
    }

    if (pathname.startsWith("/products")) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("q", trimmed);
      params.delete("page");
      if (!params.get("sort")) {
        params.set("sort", "relevance");
      }
      router.push(`/products?${params.toString()}`);
    } else {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    }

    setIsMenuOpen(false); // Close mobile menu on search
  };

  const clearSearch = () => {
    setSearchQuery("");

    if (!pathname.startsWith("/products")) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    if (!params.has("q")) {
      return;
    }

    params.delete("q");
    params.delete("page");
    if (params.get("sort") === "relevance") {
      params.delete("sort");
    }
    const query = params.toString();
    router.push(query ? `/products?${query}` : "/products");
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md transition-all duration-300">
      <MainPadding className="flex h-20 items-center justify-between px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
        {/* Logo Section */}
        <Link href="/" className="group flex flex-shrink-0 items-center">
          {/* <div className="relative w-10 h-10 mr-2 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-all">
               <Image 
                src="/logo.jpeg" 
                alt="SHE Logo" 
                fill
                className="object-cover"
              />
            </div>
            <span className="font-bold text-2xl text-slate-800 tracking-tight group-hover:text-primary transition-colors">SHE</span> */}
          {/* Now fake logo */}
          <div className="mr-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-primary">
            <span className="text-xl font-bold text-white">R</span>
          </div>
          <span className="text-2xl font-bold tracking-tight text-dark">ReVibe</span>
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="group relative mx-8 hidden max-w-lg flex-1 md:flex"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-5 w-5 text-slate-400 transition-colors group-focus-within:text-primary" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 leading-5 placeholder-slate-400 shadow-sm transition-all duration-200 focus:border-primary focus:bg-white focus:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
            placeholder="Search for vintage, tech, furniture..."
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-slate-600"
              aria-label="Clear search"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Desktop Actions */}
        <div className="hidden items-center space-x-6 md:flex">
          {/* Shop Link */}
          <Link
            href="/products"
            className="flex items-center space-x-1 font-medium text-slate-600 transition-colors hover:text-primary"
          >
            <ShoppingBag className="h-5 w-5" />
            <span>Shop</span>
          </Link>

          {/* Favorites */}
          <Link
            href={wishlistHref}
            className="text-slate-600 transition-colors hover:text-red-500"
            aria-label="Wishlist"
          >
            <Heart className="h-6 w-6" />
          </Link>

          {/* Cart with Badge */}
          <Link
            href="/cart"
            className="relative text-slate-600 transition-colors hover:text-primary"
          >
            <div className="relative">
              <ShoppingCart className="h-6 w-6" />
              {cartItemsCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 min-w-[1.25rem] rounded-full border-2 border-white bg-accent px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
                  {cartItemsCount}
                </span>
              )}
            </div>
          </Link>

          {/* List Item Button - SWAPPED TO LEFT OF PROFILE */}
          <Link
            href={user ? "/dashboard/listings/create" : "/auth/login"}
            className="flex transform items-center space-x-2 rounded-full bg-gradient-to-r from-secondary to-primary px-5 py-2.5 font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/30"
          >
            <PlusCircle className="h-5 w-5" />
            <span className="hidden lg:inline">List Item</span>
          </Link>

          {/* User Auth Section - SWAPPED TO RIGHT OF LIST ITEM */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="ml-2 focus:outline-none">
                  <Avatar className="h-9 w-9 cursor-pointer shadow-sm ring-2 ring-white transition-all hover:ring-primary">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-gradient-to-br from-secondary to-primary font-bold text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="mt-2 w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/listings" className="cursor-pointer">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/auth/login"
                className="text-sm font-medium text-slate-600 hover:text-primary"
              >
                Log in
              </Link>
              <Link
                href="/auth/register"
                className="flex transform items-center space-x-2 rounded-full bg-dark px-5 py-2.5 text-sm font-medium text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-xl"
              >
                <UserPlus className="h-4 w-4" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center space-x-4 md:hidden">
          {/* Cart Icon on Mobile Header */}
          <Link href="/cart" className="relative text-slate-600">
            <ShoppingCart className="h-6 w-6" />
            {cartItemsCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                {cartItemsCount}
              </span>
            )}
          </Link>

          <button
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-50"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>
      </MainPadding>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="animate-accordion-down border-b border-slate-100 bg-white shadow-lg md:hidden">
          <MainPadding className="py-4">
            <div className="mb-4">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-10 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-primary"
                  placeholder="Search products..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <XCircle className="h-4 w-4" />
                  </button>
                )}
              </form>
            </div>

            <div className="flex flex-col space-y-3">
              {/* Mobile Auth Status */}
              {user ? (
                <div className="mb-2 flex items-center space-x-3 rounded-xl bg-slate-50 p-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
              ) : (
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <Link
                    href="/auth/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center rounded-xl border border-slate-200 py-3 font-medium text-slate-700"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center rounded-xl bg-dark py-3 font-medium text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              <Link
                href="/products"
                className="flex items-center space-x-3 rounded-xl p-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
                onClick={() => setIsMenuOpen(false)}
              >
                <ShoppingBag className="h-5 w-5 text-slate-400" />
                <span>Shop All Items</span>
              </Link>

              <Link
                href={wishlistHref}
                className="flex items-center space-x-3 rounded-xl p-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
                onClick={() => setIsMenuOpen(false)}
              >
                <Heart className="h-5 w-5 text-slate-400" />
                <span>Wishlist</span>
              </Link>

              {user && (
                <>
                  <Link
                    href="/dashboard/listings"
                    className="flex items-center space-x-3 rounded-xl p-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard className="h-5 w-5 text-slate-400" />
                    <span>My Dashboard</span>
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center space-x-3 rounded-xl p-3 text-left font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Log Out</span>
                  </button>
                </>
              )}

              <Link
                href={user ? "/dashboard/listings/create" : "/auth/login"}
                onClick={() => setIsMenuOpen(false)}
                className="mt-4 flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-secondary to-primary py-3.5 text-center font-bold text-white shadow-md"
              >
                <PlusCircle className="h-5 w-5" />
                <span>List an Item</span>
              </Link>
            </div>
          </MainPadding>
        </div>
      )}
    </header>
  );
};

export default Header;
