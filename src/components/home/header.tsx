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
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all duration-300">
      <MainPadding className="flex justify-between items-center h-20 px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
        {/* Logo Section */}
        <Link href="/" className="flex-shrink-0 flex items-center group">
          {/* <div className="relative w-10 h-10 mr-2 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-all">
               <Image 
                src="/logo.jpeg" 
                alt="SHE Logo" 
                fill
                className="object-cover"
              />
            </div>
            <span className="font-bold text-2xl text-slate-800 tracking-tight group-hover:text-primary transition-colors">SHE</span> */}
          <div className="w-10 h-10 bg-gradient-to-br from-secondary to-primary rounded-xl flex items-center justify-center mr-2">
            <span className="text-white font-bold text-xl">R</span>
          </div>
          <span className="font-bold text-2xl text-dark tracking-tight">
            ReVibe
          </span>
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-lg mx-8 relative group"
        >
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-full leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary sm:text-sm transition-all duration-200 shadow-sm focus:shadow-md"
            placeholder="Search for vintage, tech, furniture..."
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="Clear search"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center space-x-6">
          {/* Shop Link */}
          <Link
            href="/products"
            className="text-slate-600 hover:text-primary transition-colors font-medium flex items-center space-x-1"
          >
            <ShoppingBag className="h-5 w-5" />
            <span>Shop</span>
          </Link>

          {/* Favorites */}
          <button className="text-slate-600 hover:text-red-500 transition-colors">
            <Heart className="h-6 w-6" />
          </button>

          {/* Cart with Badge */}
          <Link
            href="/cart"
            className="text-slate-600 hover:text-primary transition-colors relative"
          >
            <div className="relative">
              <ShoppingCart className="h-6 w-6" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white min-w-[1.25rem] text-center">
                  {cartItemsCount}
                </span>
              )}
            </div>
          </Link>

          {/* List Item Button - SWAPPED TO LEFT OF PROFILE */}
          <Link
            href={user ? "/dashboard/listings/create" : "/auth/login"}
            className="flex items-center space-x-2 bg-gradient-to-r from-secondary to-primary text-white px-5 py-2.5 rounded-full hover:shadow-lg hover:shadow-primary/30 transition-all duration-200 transform hover:-translate-y-0.5 font-medium"
          >
            <PlusCircle className="h-5 w-5" />
            <span className="hidden lg:inline">List Item</span>
          </Link>

          {/* User Auth Section - SWAPPED TO RIGHT OF LIST ITEM */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="focus:outline-none ml-2">
                  <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-white shadow-sm hover:ring-primary transition-all">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-gradient-to-br from-secondary to-primary text-white font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-2">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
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
                  className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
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
                className="text-slate-600 hover:text-primary font-medium text-sm"
              >
                Log in
              </Link>
              <Link
                href="/auth/register"
                className="bg-dark text-white px-5 py-2.5 rounded-full hover:bg-slate-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium text-sm flex items-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-4">
          {/* Cart Icon on Mobile Header */}
          <Link href="/cart" className="relative text-slate-600">
            <ShoppingCart className="h-6 w-6" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartItemsCount}
              </span>
            )}
          </Link>

          <button
            className="p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="h-7 w-7" />
            ) : (
              <Menu className="h-7 w-7" />
            )}
          </button>
        </div>
      </MainPadding>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 shadow-lg animate-accordion-down">
          <MainPadding className="py-4">
            <div className="mb-4">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-4 pr-10 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  placeholder="Search products..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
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
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl mb-2">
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
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <Link
                    href="/auth/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex justify-center items-center py-3 rounded-xl border border-slate-200 font-medium text-slate-700"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex justify-center items-center py-3 rounded-xl bg-dark text-white font-medium"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              <Link
                href="/products"
                className="flex items-center space-x-3 text-slate-700 font-medium p-3 hover:bg-slate-50 rounded-xl transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <ShoppingBag className="h-5 w-5 text-slate-400" />
                <span>Shop All Items</span>
              </Link>

              <Link
                href="/favorites"
                className="flex items-center space-x-3 text-slate-700 font-medium p-3 hover:bg-slate-50 rounded-xl transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <Heart className="h-5 w-5 text-slate-400" />
                <span>Favorites</span>
              </Link>

              {user && (
                <>
                  <Link
                    href="/dashboard/listings"
                    className="flex items-center space-x-3 text-slate-700 font-medium p-3 hover:bg-slate-50 rounded-xl transition-colors"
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
                    className="flex items-center space-x-3 text-red-600 font-medium p-3 hover:bg-red-50 rounded-xl transition-colors w-full text-left"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Log Out</span>
                  </button>
                </>
              )}

              <Link
                href={user ? "/dashboard/listings/create" : "/auth/login"}
                onClick={() => setIsMenuOpen(false)}
                className="w-full bg-gradient-to-r from-secondary to-primary text-white py-3.5 rounded-xl font-bold text-center shadow-md flex items-center justify-center space-x-2 mt-4"
              >
                <PlusCircle className="w-5 h-5" />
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
