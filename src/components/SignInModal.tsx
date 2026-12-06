import { FormEvent, useEffect, useState } from 'react';
import { DEMO_CUSTOMERS } from '../data/catalog';
import { CustomerProfile } from '../types';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: CustomerProfile | null;
  onSignIn: (profile: CustomerProfile) => void;
  onSignOut: () => void;
  onOpenMyOrders: () => void;
}

export function SignInModal({
  isOpen,
  onClose,
  customer,
  onSignIn,
  onSignOut,
  onOpenMyOrders,
}: SignInModalProps) {
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [name, setName] = useState(customer?.name || 'Maya Lin');
  const [email, setEmail] = useState(customer?.email || 'maya.lin@example.com');
  const [password, setPassword] = useState('freshmart123');
  const [phone, setPhone] = useState(customer?.phone || '(555) 234-8910');
  const [address, setAddress] = useState(customer?.address || '418 Maple Ridge Ave, Apt 4B');
  const [postalCode, setPostalCode] = useState(customer?.postalCode || '94110');
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setEmail(customer.email);
      setPhone(customer.phone);
      setAddress(customer.address);
      setPostalCode(customer.postalCode);
    }
    setError('');
  }, [customer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || (authTab === 'signin' && !customer && !password.trim())) {
      setError('Please enter your email and password.');
      return;
    }

    // If signing in with one of the demo emails, load their saved details unless editing profile
    const matchedDemo = DEMO_CUSTOMERS.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!customer && authTab === 'signin' && matchedDemo) {
      onSignIn(matchedDemo);
      onClose();
      return;
    }

    onSignIn({
      name: name.trim() || email.split('@')[0] || 'FreshMart Member',
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-surface border border-outline-variant shadow-2xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                person
              </span>
            </div>
            <div>
              <h2 id="signin-modal-title" className="font-headline text-headline-sm text-on-surface">
                {customer ? 'Your FreshMart Account' : 'Customer Login'}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {customer
                  ? 'Manage saved address & track orders'
                  : 'Sign in for 1-tap checkout & order history'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {!customer && (
          <>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-surface-container-low border border-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signin');
                  setError('');
                }}
                className={`py-1.5 px-3 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setError('');
                }}
                className={`py-1.5 px-3 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Quick Demo Account Buttons */}
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3 flex flex-col gap-2">
              <span className="font-label text-label-sm text-on-surface">Quick Demo Login</span>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_CUSTOMERS.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => {
                      onSignIn(demo);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-lg bg-surface border border-outline-variant hover:border-primary text-left transition-colors cursor-pointer"
                  >
                    <span className="block font-label text-label-sm text-primary truncate">{demo.name}</span>
                    <span className="block font-body text-body-sm text-on-surface-variant truncate">
                      {demo.postalCode}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {customer && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMyOrders();
            }}
            className="w-full px-4 py-3 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                receipt_long
              </span>
              <span className="font-label text-label-lg text-on-surface">View My Orders &amp; Tracking</span>
            </div>
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        )}

        {error && (
          <div className="rounded-md bg-error-container text-on-error-container px-3.5 py-2 font-body text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {(customer || authTab === 'register') && (
            <div>
              <label htmlFor="signin-name" className="block font-label text-label-sm text-on-surface mb-1">
                Full Name
              </label>
              <input
                id="signin-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          )}

          <div>
            <label htmlFor="signin-email" className="block font-label text-label-sm text-on-surface mb-1">
              Email Address
            </label>
            <input
              id="signin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          {!customer && (
            <div>
              <label htmlFor="signin-password" className="block font-label text-label-sm text-on-surface mb-1">
                Password
              </label>
              <input
                id="signin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          )}

          {(customer || authTab === 'register') && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="signin-phone" className="block font-label text-label-sm text-on-surface mb-1">
                    Phone
                  </label>
                  <input
                    id="signin-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label htmlFor="signin-postal" className="block font-label text-label-sm text-on-surface mb-1">
                    Postal Code
                  </label>
                  <input
                    id="signin-postal"
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signin-address" className="block font-label text-label-sm text-on-surface mb-1">
                  Saved Delivery Address
                </label>
                <input
                  id="signin-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-md bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </>
          )}

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              {customer ? 'Save Profile' : authTab === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
            {customer && (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="px-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:border-error hover:text-error transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
