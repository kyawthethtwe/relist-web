"use client";
import { RelistLogo } from "@/components/brand/RelistLogo";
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
  Plus,
  PlusCircle,
  Search,
  ShoppingBag,
  ShoppingCart,
  UserPlus,
  XCircle,
  X,
} from "lucide-react";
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
    <header className="sticky top-0 z-50 w-full border-b border-line bg-paper/[0.92] backdrop-blur-[12px]">
      <div className="shell flex h-[68px] items-center gap-4 lg:gap-8">
        {/* Logo Section */}
        <Link aria-label="Relist home" className="flex flex-shrink-0 items-center" href="/">
          <RelistLogo size={32} tone="on-light" />
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="group relative hidden h-[42px] max-w-[460px] flex-1 items-center md:flex"
        >
          <Search className="pointer-events-none absolute left-4 h-4 w-4 text-ink-faint" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-full w-full rounded-full border border-line bg-white pl-10 pr-9 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink"
            placeholder="Search vintage, tech, furniture…"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 text-ink-faint transition-colors hover:text-ink"
              aria-label="Clear search"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Desktop Actions */}
        <nav className="ml-auto hidden items-center gap-[26px] md:flex">
          <Link
            className="text-[14.5px] font-semibold transition-colors hover:text-lime-deep"
            href="/products"
          >
            Shop
          </Link>
          <Link
            className="hidden text-[14.5px] font-semibold transition-colors hover:text-lime-deep lg:block"
            href={user ? "/dashboard/listings" : "/auth/login"}
          >
            Sell
          </Link>
          <Link
            className="hidden text-[14.5px] font-semibold transition-colors hover:text-lime-deep lg:block"
            href="/#how-it-works"
          >
            How it works
          </Link>

          <div className="h-[22px] w-px bg-line" />

          <div className="flex items-center gap-4">
            <Link
              href={wishlistHref}
              aria-label="Wishlist"
              className="transition-colors hover:text-lime-deep"
            >
              <Heart className="h-5 w-5" strokeWidth={1.8} />
            </Link>
            <Link
              href="/cart"
              aria-label="Cart"
              className="relative transition-colors hover:text-lime-deep"
            >
              <ShoppingCart className="h-5 w-5" strokeWidth={1.8} />
              {cartItemsCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime px-1 font-mono text-[10px] font-medium leading-none text-ink">
                  {cartItemsCount}
                </span>
              )}
            </Link>
          </div>

          <Link
            href={user ? "/dashboard/listings/create" : "/auth/login"}
            className="flex h-10 items-center gap-[7px] rounded-full bg-lime px-5 text-[14.5px] font-bold text-ink transition-colors hover:bg-lime-hover"
          >
            <Plus className="h-[15px] w-[15px]" strokeWidth={2.4} />
            <span>List an item</span>
          </Link>

          {/* User Auth Section - SWAPPED TO RIGHT OF LIST ITEM */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="focus:outline-none">
                  <Avatar className="h-[34px] w-[34px] cursor-pointer transition-opacity hover:opacity-85">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-ink text-[13.5px] font-extrabold text-lime">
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
            <div className="flex items-center gap-3">
              <Link
                href="/auth/login"
                className="text-[14.5px] font-semibold transition-colors hover:text-lime-deep"
              >
                Log in
              </Link>
              <Link
                href="/auth/register"
                className="flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[14.5px] font-bold text-paper transition-colors hover:bg-black"
              >
                <UserPlus className="h-4 w-4" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center space-x-4 md:hidden">
          {/* Cart Icon on Mobile Header */}
          <Link href="/cart" className="relative text-ink-soft">
            <ShoppingCart className="h-6 w-6" />
            {cartItemsCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-lime font-mono text-[10px] font-medium text-ink">
                {cartItemsCount}
              </span>
            )}
          </Link>

          <button
            className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-accent"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="animate-accordion-down border-b border-line bg-white shadow-lg md:hidden">
          <MainPadding className="py-4">
            <div className="mb-4">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full rounded-xl border border-line bg-paper py-3 pl-4 pr-10 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-lime-deep"
                  placeholder="Search products..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-ink/40 transition-colors hover:text-ink-soft"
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
                <div className="mb-2 flex items-center space-x-3 rounded-xl bg-paper p-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-ink">{user.name}</p>
                    <p className="text-xs text-ink-soft">{user.email}</p>
                  </div>
                </div>
              ) : (
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <Link
                    href="/auth/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center rounded-xl border border-line py-3 font-medium text-ink-soft"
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
                className="flex items-center space-x-3 rounded-xl p-3 font-medium text-ink-soft transition-colors hover:bg-accent"
                onClick={() => setIsMenuOpen(false)}
              >
                <ShoppingBag className="h-5 w-5 text-ink/40" />
                <span>Shop All Items</span>
              </Link>

              <Link
                href={wishlistHref}
                className="flex items-center space-x-3 rounded-xl p-3 font-medium text-ink-soft transition-colors hover:bg-accent"
                onClick={() => setIsMenuOpen(false)}
              >
                <Heart className="h-5 w-5 text-ink/40" />
                <span>Wishlist</span>
              </Link>

              {user && (
                <>
                  <Link
                    href="/dashboard/listings"
                    className="flex items-center space-x-3 rounded-xl p-3 font-medium text-ink-soft transition-colors hover:bg-accent"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard className="h-5 w-5 text-ink/40" />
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
                className="mt-4 flex w-full items-center justify-center space-x-2 rounded-full bg-lime py-3.5 text-center font-bold tracking-[-0.01em] text-ink"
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
