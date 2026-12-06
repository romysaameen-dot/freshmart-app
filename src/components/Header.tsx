import { FormEvent, useState } from 'react';
import { CustomerProfile } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenSignIn: () => void;
  onOpenAdmin: () => void;
  onOpenRider: () => void;
  onNavigateSection: (sectionId: string) => void;
  customer: CustomerProfile | null;
}

export function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  cartCount,
  onOpenCart,
  onOpenTrackOrder,
  onOpenSignIn,
  onOpenAdmin,
  onOpenRider,
  onNavigateSection,
  customer,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const handleMobileAction = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 lg:gap-6">
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          {/* FreshMart Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[22px] sm:text-[24px]" aria-hidden="true">
                eco
              </span>
            </div>
            <span className="font-headline text-headline-sm sm:text-headline-md text-primary tracking-tight whitespace-nowrap shrink-0">
              FreshMart
            </span>
          </a>
        </div>

        {/* Global Search Bar (Desktop & Tablet) */}
        <form
          id="desktop-search-form"
          role="search"
          onSubmit={handleSubmit}
          className="hidden md:flex items-center flex-1 max-w-xl rounded-full bg-surface-container-low border border-outline-variant focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 px-4 py-1.5 gap-2 transition-colors duration-100"
        >
          <span className="material-symbols-outlined text-[20px] text-on-surface-variant shrink-0" aria-hidden="true">
            search
          </span>
          <input
            id="search-input-desktop"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search FreshMart products"
            placeholder="Search apples, milk, rice, detergent..."
            className="w-full bg-transparent border-none p-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="w-6 h-6 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
          <button
            type="submit"
            aria-label="Submit search"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Primary Navigation & Actions */}
        <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2 lg:gap-4 shrink-0">
          <a
            href="#categories"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('categories');
            }}
            className="hidden lg:inline-block font-label text-label-lg text-on-surface hover:text-primary px-2 py-1 transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            Categories
          </a>
          <a
            href="#offers"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('offers');
            }}
            className="hidden lg:inline-block font-label text-label-lg text-on-surface hover:text-primary px-2 py-1 transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            Offers
          </a>
          <button
            type="button"
            onClick={onOpenTrackOrder}
            className="hidden sm:inline-flex font-label text-label-lg text-on-surface hover:text-primary px-2 py-1 transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={onOpenSignIn}
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-on-surface hover:text-primary px-2.5 sm:px-3 py-2 rounded-full hover:bg-surface-container-low transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              person
            </span>
            <span className="max-w-[90px] sm:max-w-[110px] truncate">
              {customer ? customer.name.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          {/* Cart Button */}
          <button
            id="cart-button-desktop"
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              shopping_bag
            </span>
            <span className="hidden sm:inline">Cart</span>
            <span
              id="cart-count-desktop"
              role="status"
              aria-label={`${cartCount} items in cart`}
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-surface text-primary font-label text-label-sm tabular-nums"
            >
              {cartCount}
            </span>
          </button>
        </nav>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex items-center w-full rounded-full bg-surface-container-low border border-outline-variant focus-within:border-primary px-3.5 py-1.5 gap-2"
        >
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0" aria-hidden="true">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search FreshMart products"
            placeholder="Search apples, milk, rice, detergent..."
            className="w-full bg-transparent border-none p-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="w-7 h-7 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Mobile / Tablet Navigation Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-surface-container-low px-4 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigateSection('categories'))}
            className="w-full text-left px-3 py-2.5 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container flex items-center gap-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              category
            </span>
            <span>Shop by Category</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigateSection('offers'))}
            className="w-full text-left px-3 py-2.5 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container flex items-center gap-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              local_offer
            </span>
            <span>Weekly Offers</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileAction(onOpenTrackOrder)}
            className="w-full text-left px-3 py-2.5 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container flex items-center gap-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              package_2
            </span>
            <span>Track Order</span>
          </button>
          <div className="my-1 border-t border-outline-variant/60" />
          <button
            type="button"
            onClick={() => handleMobileAction(onOpenAdmin)}
            className="w-full text-left px-3 py-2.5 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container flex items-center gap-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Admin Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileAction(onOpenRider)}
            className="w-full text-left px-3 py-2.5 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container flex items-center gap-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              two_wheeler
            </span>
            <span>Delivery Rider Dashboard</span>
          </button>
        </div>
      )}
    </header>
  );
}
