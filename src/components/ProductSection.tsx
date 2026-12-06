import { useState } from 'react';
import { CartItem, FilterCategory, Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductSectionProps {
  products: Product[];
  cartItems: CartItem[];
  activeFilter: FilterCategory;
  dealsOnly: boolean;
  searchQuery: string;
  onSelectFilter: (filter: FilterCategory) => void;
  onToggleDealsOnly: (value: boolean) => void;
  onClearFilters: () => void;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onInspectProduct: (product: Product) => void;
}

const FILTER_OPTIONS: { label: string; value: FilterCategory }[] = [
  { label: 'All Items', value: 'All' },
  { label: 'Grocery', value: 'Grocery' },
  { label: 'Fruits', value: 'Fruits' },
  { label: 'Vegetables', value: 'Vegetables' },
  { label: 'Household Items', value: 'Household Items' },
];

export function ProductSection({
  products,
  cartItems,
  activeFilter,
  dealsOnly,
  searchQuery,
  onSelectFilter,
  onToggleDealsOnly,
  onClearFilters,
  onAddToCart,
  onUpdateQuantity,
  onInspectProduct,
}: ProductSectionProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAddClick = (product: Product) => {
    if (product.stock <= 0) return;
    onAddToCart(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 900);
  };

  return (
    <section id="products" aria-labelledby="products-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="products-heading" className="font-headline text-headline-md text-on-surface">
            {activeFilter === 'All' ? 'Fresh Picks for You' : activeFilter}
          </h2>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
          {dealsOnly && (
            <button
              type="button"
              onClick={() => onToggleDealsOnly(false)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm cursor-pointer hover:opacity-90 transition-opacity"
            >
              <span>Weekly Deals</span>
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter products by category">
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.value && !dealsOnly;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  onToggleDealsOnly(false);
                  onSelectFilter(option.value);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-lg transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                  isSelected
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="rounded-xl bg-surface-container-low border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-primary" aria-hidden="true">
            search_off
          </span>
          <h3 className="font-headline text-headline-sm text-on-surface">No matching groceries found</h3>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            {searchQuery
              ? `We could not find items matching "${searchQuery}" in this aisle.`
              : 'Try switching categories or viewing all fresh items.'}
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
          >
            Show All Fresh Picks
          </button>
        </div>
      ) : (
        <div id="product-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {products.map((product) => {
            const cartItem = cartItems.find((item) => item.productId === product.id);
            const qtyInCart = cartItem?.quantity || 0;
            const isAdded = recentlyAddedId === product.id;
            const isOutOfStock = product.stock <= 0;
            const atStockLimit = qtyInCart >= product.stock;

            return (
              <article
                key={product.id}
                className="h-full rounded-lg bg-surface border border-outline-variant hover:border-primary transition-all duration-100 hover:-translate-y-0.5 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    className="relative w-full h-48 rounded-md bg-surface-container-low overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary group"
                    aria-label={`View details for ${product.name}`}
                  >
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                      fallbackLabel={product.name}
                    />
                    {product.badge && (
                      <span
                        className={`absolute top-2.5 left-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          product.badge.tone === 'tertiary'
                            ? 'bg-tertiary-container text-on-tertiary-container'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {product.badge.label}
                      </span>
                    )}
                    {isOutOfStock && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm">
                        Out of Stock
                      </span>
                    )}
                  </button>

                  <header className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-on-surface-variant">
                        {product.category}
                      </span>
                      {qtyInCart > 0 && (
                        <div className="inline-flex items-center gap-1 rounded-full bg-surface-container-low border border-outline-variant px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-5 h-5 rounded-full flex items-center justify-center text-primary hover:bg-secondary-container transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              remove
                            </span>
                          </button>
                          <span className="font-mono text-body-sm text-primary font-semibold tabular-nums px-1">
                            {qtyInCart} in bag
                          </span>
                          <button
                            type="button"
                            disabled={atStockLimit}
                            onClick={() => onUpdateQuantity(product.id, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                              atStockLimit
                                ? 'text-outline cursor-not-allowed'
                                : 'text-primary hover:bg-secondary-container cursor-pointer'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              add
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="text-left font-title text-title-md text-on-surface hover:text-primary transition-colors cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="font-body text-body-sm text-on-surface-variant">{product.description}</p>
                  </header>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant/50">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.originalPrice && (
                      <span className="font-mono text-body-sm text-outline line-through tabular-nums">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isOutOfStock || atStockLimit}
                    onClick={() => handleAddClick(product)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-sm transition-colors duration-100 whitespace-nowrap shrink-0 min-h-[38px] ${
                      isOutOfStock || atStockLimit
                        ? 'bg-surface-container text-outline cursor-not-allowed'
                        : isAdded
                        ? 'bg-secondary-container text-on-secondary-container cursor-pointer'
                        : 'bg-primary text-on-primary hover:bg-primary-container cursor-pointer'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {isAdded ? 'check' : 'add'}
                    </span>
                    <span>
                      {isOutOfStock
                        ? 'Unavailable'
                        : atStockLimit
                        ? 'Max Stock'
                        : isAdded
                        ? 'Added'
                        : 'Add to Cart'}
                    </span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
