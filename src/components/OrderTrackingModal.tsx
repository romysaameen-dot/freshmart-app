import { useEffect, useState } from 'react';
import { OrderRecord, OrderStatus } from '../types';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
  selectedOrderId: string | null;
  onSelectOrder: (id: string) => void;
}

const DELIVERY_STEPS: OrderStatus[] = [
  'Order Confirmed',
  'Packing Fresh Items',
  'Out for Delivery',
  'Delivered',
];

const PICKUP_STEPS: OrderStatus[] = [
  'Order Confirmed',
  'Packing Fresh Items',
  'Ready for Pickup',
  'Delivered',
];

export function OrderTrackingModal({
  isOpen,
  onClose,
  orders,
  selectedOrderId,
  onSelectOrder,
}: OrderTrackingModalProps) {
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    setLookupError('');
  }, [isOpen, selectedOrderId]);

  if (!isOpen) return null;

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0] || null;
  const steps = activeOrder?.fulfillment === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
  const activeStepIndex = activeOrder ? Math.max(0, steps.indexOf(activeOrder.status)) : 0;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase().replace(/^#/, '');
    const found = orders.find((o) => o.id.toUpperCase() === cleaned);
    if (found) {
      onSelectOrder(found.id);
      setLookupError('');
    } else {
      setLookupError(`No order found with ID "${lookupInput.trim()}". Try FM-1042 or FM-1043.`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-surface border border-outline-variant shadow-2xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="tracking-modal-title" className="font-headline text-headline-md text-on-surface">
              Track Your FreshMart Order
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Real-time preparation and fulfillment updates from Oak Street
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracking"
            className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Order Selector & Lookup */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {orders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => onSelectOrder(ord.id)}
                className={`px-3.5 py-1.5 rounded-full font-mono text-body-sm transition-colors cursor-pointer ${
                  activeOrder?.id === ord.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                #{ord.id}
              </button>
            ))}
          </div>

          <form onSubmit={handleLookup} className="flex items-center gap-2">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Order ID (e.g. FM-1042)"
              aria-label="Lookup order ID"
              className="rounded-full bg-surface-container-low border border-outline-variant px-3.5 py-1.5 font-mono text-body-sm text-on-surface focus:outline-none focus:border-primary w-44"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Find
            </button>
          </form>
        </div>

        {lookupError && <p className="font-body text-body-sm text-error">{lookupError}</p>}

        {activeOrder && (
          <>
            {/* Status Card */}
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-body-sm text-primary font-semibold">
                    Order #{activeOrder.id}
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">{activeOrder.status}</h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {activeOrder.fulfillment === 'delivery' ? 'local_shipping' : 'storefront'}
                  </span>
                  {activeOrder.estimatedTime}
                </span>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {steps.map((stepLabel, idx) => {
                  const completed = idx <= activeStepIndex;
                  const current = idx === activeStepIndex;
                  return (
                    <div key={stepLabel} className="flex flex-col gap-1.5">
                      <div
                        className={`h-2 rounded-full transition-colors ${
                          completed ? 'bg-primary' : 'bg-surface-container-high'
                        }`}
                      />
                      <span
                        className={`font-label text-label-sm ${
                          current ? 'text-primary' : completed ? 'text-on-surface' : 'text-outline'
                        }`}
                      >
                        {stepLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-outline-variant/60 grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
                <div>
                  <span className="text-on-surface-variant block">Recipient</span>
                  <span className="text-on-surface">
                    {activeOrder.customerName} • {activeOrder.customerPhone}
                  </span>
                </div>
                <div>
                  <span className="text-on-surface-variant block">
                    {activeOrder.fulfillment === 'delivery' ? 'Delivery Destination' : 'Store Pickup'}
                  </span>
                  <span className="text-on-surface">{activeOrder.deliveryAddress}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant block">Payment Status</span>
                  <span className="text-on-surface font-medium">
                    {activeOrder.paymentMethod} • {activeOrder.paymentStatus}
                    {activeOrder.transactionRef ? ` (${activeOrder.transactionRef})` : ''}
                  </span>
                </div>
                {activeOrder.fulfillment === 'delivery' && (
                  <div>
                    <span className="text-on-surface-variant block">Delivery Rider</span>
                    <span className="text-on-surface">
                      {activeOrder.assignedRider ? activeOrder.assignedRider : 'Assigning Oak Street rider'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Receipt */}
            <div className="rounded-lg border border-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-title text-title-md text-on-surface">Order Receipt</h4>
                <span className="font-body text-body-sm text-on-surface-variant">{activeOrder.createdAt}</span>
              </div>
              <div className="flex flex-col gap-2">
                {activeOrder.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between text-body-md">
                    <span className="text-on-surface">
                      <span className="font-mono text-primary mr-2 tabular-nums">{item.quantity}×</span>
                      {item.name}
                    </span>
                    <span className="font-mono text-on-surface tabular-nums">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-outline-variant flex flex-col gap-1 text-body-sm">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${activeOrder.subtotal.toFixed(2)}</span>
                </div>
                {activeOrder.discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Promo Discount</span>
                    <span className="font-mono tabular-nums">-${activeOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-on-surface-variant">
                  <span>Delivery / Pickup Fee</span>
                  <span className="font-mono tabular-nums">
                    {activeOrder.deliveryFee === 0 ? 'Free' : `$${activeOrder.deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 font-title text-title-md text-on-surface">
                  <span>Total</span>
                  <span className="font-mono text-primary tabular-nums">${activeOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
