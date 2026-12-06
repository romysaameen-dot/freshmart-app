import { HERO_BANNER_IMAGE } from '../data/catalog';
import { FulfillmentMethod } from '../types';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onShopWeeklyDeals: () => void;
  onBrowseAisles: () => void;
  selectedFulfillment: FulfillmentMethod;
  onSelectFulfillment: (method: FulfillmentMethod) => void;
}

export function HeroSection({
  onShopWeeklyDeals,
  onBrowseAisles,
  selectedFulfillment,
  onSelectFulfillment,
}: HeroSectionProps) {
  return (
    <section id="offers" aria-labelledby="promo-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Main Weekly Offer Banner */}
      <div className="lg:col-span-8 rounded-xl bg-surface-container-low border border-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col items-start justify-center gap-4">
          <span
            role="status"
            className="inline-flex items-center px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm whitespace-nowrap"
          >
            Weekly Offer • 20% OFF
          </span>
          <h1
            id="promo-heading"
            className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance"
          >
            Fresh produce delivered to your door
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
            Shop farm-fresh fruits, crisp vegetables, pantry staples, and everyday household essentials at neighborhood prices.
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <button
              type="button"
              onClick={onShopWeeklyDeals}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shop Weekly Deals
            </button>
            <button
              type="button"
              onClick={onBrowseAisles}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:bg-surface-container-high transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Aisles
            </button>
          </div>
        </div>
        <div className="md:col-span-5 h-64 md:h-full min-h-[280px]">
          <SafeImage
            src={HERO_BANNER_IMAGE}
            alt="Fresh organic vegetables, avocados, and tomatoes on a white counter"
            className="w-full h-full object-cover"
            fallbackLabel="Fresh Harvest Produce"
            fallbackIcon="eco"
          />
        </div>
      </div>

      {/* Side Promo & Fulfillment Cards */}
      <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-4">
        <button
          type="button"
          onClick={() => onSelectFulfillment('delivery')}
          className={`flex-1 rounded-lg bg-primary text-on-primary p-6 flex flex-col justify-between gap-3 text-left transition-all duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            selectedFulfillment === 'delivery' ? 'ring-2 ring-primary ring-offset-2' : 'hover:bg-primary-container'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap">
              Same-Day Delivery
            </span>
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              local_shipping
            </span>
          </div>
          <div>
            <h2 className="font-headline text-headline-sm text-on-primary mb-1">Free Delivery Over $35.00</h2>
            <p className="font-body text-body-md text-on-primary-container">
              Order before 4:00 PM for doorstep delivery today.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectFulfillment('pickup')}
          className={`flex-1 rounded-lg bg-surface-container-low border p-6 flex flex-col justify-between gap-3 text-left transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            selectedFulfillment === 'pickup'
              ? 'border-primary bg-surface-container'
              : 'border-outline-variant hover:border-primary hover:bg-surface-container'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap">
              Store Pickup
            </span>
            <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">
              storefront
            </span>
          </div>
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface mb-1">Ready in 30 Minutes</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Pick up at FreshMart Oak Street with zero fees.
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
