import { useEffect, useState } from 'react';
import { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart(product, Math.min(quantity, product.stock));
    setQuantity(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-surface border border-outline-variant shadow-2xl grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 bg-surface-container-low min-h-[220px] relative">
          <SafeImage
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            fallbackLabel={product.name}
          />
          {product.badge && (
            <span
              className={`absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${
                product.badge.tone === 'tertiary'
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              {product.badge.label}
            </span>
          )}
        </div>

        <div className="md:col-span-7 p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label text-label-sm text-primary">
                  {product.category} • {product.origin}
                </p>
                <h2 id="product-modal-title" className="font-headline text-headline-md text-on-surface mt-0.5">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <p className="font-body text-body-md text-on-surface-variant">
              {product.description} •{' '}
              <span className="font-mono text-primary tabular-nums">{product.stock} in stock</span>
            </p>

            <ul className="flex flex-col gap-1.5 pt-1">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                  <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                    check_circle
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3 font-body text-body-sm text-on-surface-variant">
              {product.nutritionOrDetails}
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-headline-sm text-primary font-semibold tabular-nums">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="font-mono text-body-md text-outline line-through tabular-nums">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-low">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">remove</span>
                </button>
                <span className="w-8 text-center font-mono text-body-md tabular-nums">{quantity}</span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-9 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span>
                  {isOutOfStock ? 'Out of Stock' : `Add $${(product.price * quantity).toFixed(2)}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
