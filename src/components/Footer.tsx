interface FooterProps {
  onOpenOffers: () => void;
  onOpenTrackOrder: () => void;
  onOpenAdmin: () => void;
  onOpenRider: () => void;
}

export function Footer({ onOpenOffers, onOpenTrackOrder, onOpenAdmin, onOpenRider }: FooterProps) {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-low mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined material-symbols-filled text-[20px] text-primary"
            aria-hidden="true"
          >
            eco
          </span>
          <span className="font-headline text-title-md text-on-surface">FreshMart</span>
          <span className="font-body text-body-sm text-on-surface-variant">
            • Fresh groceries &amp; daily essentials
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={onOpenOffers}
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Weekly Offers
          </button>
          <button
            type="button"
            onClick={onOpenTrackOrder}
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Order Tracking
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Admin Dashboard
          </button>
          <button
            type="button"
            onClick={onOpenRider}
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            Rider Dashboard
          </button>
        </div>
      </div>
    </footer>
  );
}
