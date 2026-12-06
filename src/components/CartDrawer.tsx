import { FormEvent, useEffect, useState } from 'react';
import { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_FEE } from '../data/catalog';
import {
  CartItem,
  CustomerProfile,
  FulfillmentMethod,
  OrderItemSnapshot,
  OrderRecord,
  PaymentMethod,
  Product,
} from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  cartItems: CartItem[];
  fulfillment: FulfillmentMethod;
  onChangeFulfillment: (method: FulfillmentMethod) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  customer: CustomerProfile | null;
  onPlaceOrder: (order: OrderRecord) => void;
}

const PICKUP_WINDOWS = ['Ready in 30 minutes', 'Today, 5:00 PM – 5:30 PM', 'Today, 6:30 PM – 7:00 PM'];

export function CartDrawer({
  isOpen,
  onClose,
  products,
  cartItems,
  fulfillment,
  onChangeFulfillment,
  onUpdateQuantity,
  onRemoveItem,
  customer,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState(customer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(customer?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(customer?.address || '');
  const [postalCode, setPostalCode] = useState(customer?.postalCode || '');
  const [pickupWindow, setPickupWindow] = useState(PICKUP_WINDOWS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card (Online Demo)');

  // Online Payment Demo fields
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvc, setCardCvc] = useState('424');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Cash on Delivery notes
  const [codChangeNote, setCodChangeNote] = useState('Exact amount or mobile POS');

  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (customer) {
      setCustomerName((prev) => prev || customer.name);
      setCustomerPhone((prev) => prev || customer.phone);
      setDeliveryAddress((prev) => prev || customer.address);
      setPostalCode((prev) => prev || customer.postalCode);
    }
  }, [customer]);

  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
      setFormError('');
      setIsProcessingPayment(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const detailedItems = cartItems
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is { productId: string; quantity: number; product: Product } => entry !== null);

  const subtotal = detailedItems.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const discount = appliedPromo === 'FRESH20' ? Number((subtotal * 0.2).toFixed(2)) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const qualifiesFreeDelivery = discountedSubtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    fulfillment === 'pickup' || detailedItems.length === 0 || qualifiesFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const total = Number((discountedSubtotal + deliveryFee).toFixed(2));
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - discountedSubtotal);
  const progressPercent = Math.min(100, Math.round((discountedSubtotal / FREE_DELIVERY_THRESHOLD) * 100));

  const handleApplyPromo = (codeToTry?: string) => {
    const normalized = (codeToTry ?? promoCode).trim().toUpperCase();
    if (!normalized) {
      setPromoError('Enter a promo code such as FRESH20.');
      return;
    }
    if (normalized === 'FRESH20') {
      setAppliedPromo('FRESH20');
      setPromoCode('FRESH20');
      setPromoError('');
    } else {
      setPromoError('Code not recognized. Try FRESH20 for 20% off.');
    }
  };

  const handleFillDemoCard = () => {
    setCardNumber('4242 4242 4242 4242');
    setCardExpiry('08/28');
    setCardCvc('424');
    setFormError('');
  };

  const finalizeOrder = () => {
    const orderItems: OrderItemSnapshot[] = detailedItems.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      unit: entry.product.unit,
      price: entry.product.price,
      quantity: entry.quantity,
      imageUrl: entry.product.imageUrl,
    }));

    const isOnlinePaid = paymentMethod === 'Card (Online Demo)';
    const newOrder: OrderRecord = {
      id: `FM-${Math.floor(1050 + Math.random() * 8900)}`,
      createdAt: 'Just now',
      fulfillment,
      status: 'Order Confirmed',
      paymentMethod,
      paymentStatus: isOnlinePaid ? 'Paid (Online Demo)' : 'Due on Delivery (COD)',
      transactionRef: isOnlinePaid ? `TXN-${Math.floor(100000 + Math.random() * 899999)}` : undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress:
        fulfillment === 'delivery'
          ? `${deliveryAddress.trim()}, ${postalCode.trim()}`
          : 'FreshMart Oak Street (Store Pickup)',
      pickupWindow: fulfillment === 'pickup' ? pickupWindow : undefined,
      items: orderItems,
      subtotal: Number(subtotal.toFixed(2)),
      discount,
      deliveryFee,
      total,
      estimatedTime:
        fulfillment === 'delivery' ? 'Arriving today within 2 hours' : `${pickupWindow} at Oak Street`,
    };

    onPlaceOrder(newOrder);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Please enter your full name and phone number.');
      return;
    }
    if (fulfillment === 'delivery' && (!deliveryAddress.trim() || !postalCode.trim())) {
      setFormError('Please enter your street address and postal code for delivery.');
      return;
    }

    if (paymentMethod === 'Card (Online Demo)') {
      const cleanDigits = cardNumber.replace(/\s+/g, '');
      if (cleanDigits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setFormError('Please complete the demo card number, expiry (MM/YY), and 3-digit CVC.');
        return;
      }
      setFormError('');
      setIsProcessingPayment(true);
      window.setTimeout(() => {
        setIsProcessingPayment(false);
        finalizeOrder();
      }, 550);
      return;
    }

    setFormError('');
    finalizeOrder();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-on-surface/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-surface h-full flex flex-col border-l border-outline-variant shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </button>
            )}
            <h2 id="cart-drawer-title" className="font-headline text-headline-sm text-on-surface">
              {step === 'cart' ? 'Your FreshMart Bag' : 'Checkout & Payment'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Fulfillment Toggle */}
        <div className="px-5 sm:px-6 py-3 bg-surface-container-low border-b border-outline-variant">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-surface border border-outline-variant">
            <button
              type="button"
              onClick={() => onChangeFulfillment('delivery')}
              className={`py-2 px-3 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                fulfillment === 'delivery'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Same-Day Delivery
            </button>
            <button
              type="button"
              onClick={() => onChangeFulfillment('pickup')}
              className={`py-2 px-3 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                fulfillment === 'pickup'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Store Pickup (Free)
            </button>
          </div>

          {fulfillment === 'delivery' && detailedItems.length > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-body-sm text-on-surface-variant mb-1.5">
                <span>
                  {qualifiesFreeDelivery
                    ? 'You unlocked Free Same-Day Delivery!'
                    : `Add $${amountToFreeDelivery.toFixed(2)} more for Free Delivery`}
                </span>
                <span className="font-mono text-primary font-semibold tabular-nums">{progressPercent}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Drawer Body */}
        {detailedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-surface-container-low text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                shopping_bag
              </span>
            </div>
            <h3 className="font-headline text-headline-sm text-on-surface">Your bag is empty</h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-xs">
              Add farm-fresh produce, dairy, bakery loaves, or household essentials to get started.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              Browse Fresh Picks
            </button>
          </div>
        ) : step === 'cart' ? (
          <>
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 flex flex-col gap-4">
              {detailedItems.map(({ product, quantity }) => {
                const atLimit = quantity >= product.stock;
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3.5 pb-4 border-b border-outline-variant/50 last:border-b-0"
                  >
                    <div className="w-16 h-16 rounded-md bg-surface-container-low overflow-hidden shrink-0 border border-outline-variant/50">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        fallbackLabel={product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-title text-title-md text-on-surface truncate">{product.name}</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">{product.unit}</p>
                      <p className="font-mono text-mono-md text-primary font-semibold tabular-nums mt-1">
                        ${(product.price * quantity).toFixed(2)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-low">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="w-9 h-9 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">remove</span>
                        </button>
                        <span className="w-7 text-center font-mono text-body-md tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          disabled={atLimit}
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className={`w-9 h-9 flex items-center justify-center ${
                            atLimit ? 'text-outline cursor-not-allowed' : 'text-on-surface hover:text-primary cursor-pointer'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        className="font-body text-body-sm text-on-surface-variant hover:text-error cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Promo Code Box */}
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-label text-label-sm text-on-surface">Weekly Promo Code</span>
                  {!appliedPromo && (
                    <button
                      type="button"
                      onClick={() => handleApplyPromo('FRESH20')}
                      className="font-mono text-body-sm text-primary hover:underline cursor-pointer"
                    >
                      Apply FRESH20 (20% off)
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code (e.g. FRESH20)"
                    aria-label="Promo code"
                    className="flex-1 rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoCode('');
                      }}
                      className="px-3.5 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm cursor-pointer whitespace-nowrap"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApplyPromo()}
                      className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {promoError && <p className="mt-1.5 font-body text-body-sm text-error">{promoError}</p>}
                {appliedPromo && (
                  <p className="mt-1.5 font-body text-body-sm text-primary">
                    Code {appliedPromo} applied — saving ${discount.toFixed(2)}!
                  </p>
                )}
              </div>
            </div>

            {/* Summary Footer */}
            <div className="p-5 sm:p-6 border-t border-outline-variant bg-surface-container-low flex flex-col gap-3">
              <div className="flex flex-col gap-1.5 text-body-md">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Weekly Offer (20%)</span>
                    <span className="font-mono tabular-nums">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-on-surface-variant">
                  <span>{fulfillment === 'delivery' ? 'Same-Day Delivery' : 'Oak Street Pickup'}</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-outline-variant font-title text-title-md text-on-surface">
                  <span>Total</span>
                  <span className="font-mono text-primary tabular-nums">${total.toFixed(2)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 flex flex-col gap-4">
              {formError && (
                <div className="rounded-md bg-error-container text-on-error-container px-3.5 py-2.5 font-body text-body-sm">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="checkout-name" className="block font-label text-label-sm text-on-surface mb-1">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Maya Lin"
                  className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block font-label text-label-sm text-on-surface mb-1">
                  Phone Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(555) 234-8910"
                  className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              {fulfillment === 'delivery' ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-address" className="block font-label text-label-sm text-on-surface mb-1">
                      Delivery Street Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="418 Maple Ridge Ave, Apt 4B"
                      className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-postal" className="block font-label text-label-sm text-on-surface mb-1">
                      Postal Code
                    </label>
                    <input
                      id="checkout-postal"
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="94110"
                      className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <span className="block font-label text-label-sm text-on-surface mb-2">
                    Oak Street Pickup Window
                  </span>
                  <div className="flex flex-col gap-2">
                    {PICKUP_WINDOWS.map((slot) => (
                      <label
                        key={slot}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${
                          pickupWindow === slot
                            ? 'border-primary bg-surface-container-low'
                            : 'border-outline-variant bg-surface'
                        }`}
                      >
                        <input
                          type="radio"
                          name="pickupWindow"
                          checked={pickupWindow === slot}
                          onChange={() => setPickupWindow(slot)}
                          className="accent-primary"
                        />
                        <span className="font-body text-body-md text-on-surface">{slot}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Payment Method Selector */}
              <div>
                <span className="block font-label text-label-sm text-on-surface mb-2">Payment Method</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Card (Online Demo)', 'Cash on Delivery'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method);
                        setFormError('');
                      }}
                      className={`py-2.5 px-3 rounded-lg border font-label text-label-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        paymentMethod === method
                          ? 'border-primary bg-secondary-container text-on-secondary-container'
                          : 'border-outline-variant bg-surface text-on-surface hover:border-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {method === 'Card (Online Demo)' ? 'credit_card' : 'payments'}
                      </span>
                      <span className="truncate">
                        {method === 'Card (Online Demo)' ? 'Online Payment' : 'Cash on Delivery'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Online Payment Demo Panel */}
              {paymentMethod === 'Card (Online Demo)' ? (
                <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-primary">
                      Online Payment Demo (No real charge)
                    </span>
                    <button
                      type="button"
                      onClick={handleFillDemoCard}
                      className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      Use Test Card
                    </button>
                  </div>
                  <div>
                    <label htmlFor="demo-card-num" className="block font-body text-body-sm text-on-surface-variant mb-1">
                      Demo Card Number
                    </label>
                    <input
                      id="demo-card-num"
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-mono text-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="demo-card-exp" className="block font-body text-body-sm text-on-surface-variant mb-1">
                        Expiry
                      </label>
                      <input
                        id="demo-card-exp"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/28"
                        className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-mono text-body-md text-on-surface focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label htmlFor="demo-card-cvc" className="block font-body text-body-sm text-on-surface-variant mb-1">
                        CVC
                      </label>
                      <input
                        id="demo-card-cvc"
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="424"
                        className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-mono text-body-md text-on-surface focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-on-surface">
                      Cash on Delivery Verification
                    </span>
                    <span className="font-mono text-label-sm text-primary tabular-nums">
                      Due: ${total.toFixed(2)}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Pay your FreshMart rider in cash or tap-to-pay upon doorstep arrival.
                  </p>
                  <select
                    value={codChangeNote}
                    onChange={(e) => setCodChangeNote(e.target.value)}
                    aria-label="Cash on delivery preference"
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="Exact amount or mobile POS">I have exact cash / mobile tap</option>
                    <option value="Need change for $50 bill">Please bring change for a $50 bill</option>
                    <option value="Need change for $100 bill">Please bring change for a $100 bill</option>
                  </select>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 border-t border-outline-variant bg-surface-container-low flex flex-col gap-3">
              <div className="flex items-center justify-between font-title text-title-md text-on-surface">
                <span>Order Total ({detailedItems.reduce((a, b) => a + b.quantity, 0)} items)</span>
                <span className="font-mono text-primary tabular-nums">${total.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                disabled={isProcessingPayment}
                className="w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer disabled:opacity-70"
              >
                {isProcessingPayment
                  ? 'Authorizing Demo Payment...'
                  : paymentMethod === 'Card (Online Demo)'
                  ? `Pay $${total.toFixed(2)} & Place Order`
                  : `Confirm COD Order • $${total.toFixed(2)}`}
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
