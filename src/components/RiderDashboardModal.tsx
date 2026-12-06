import { useState } from 'react';
import { DELIVERY_RIDERS } from '../data/catalog';
import { OrderRecord, OrderStatus, PaymentStatus } from '../types';

interface RiderDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
  onAssignRider: (orderId: string, riderName: string) => void;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onUpdatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => void;
  onSwitchToAdmin: () => void;
}

export function RiderDashboardModal({
  isOpen,
  onClose,
  orders,
  onAssignRider,
  onUpdateOrderStatus,
  onUpdatePaymentStatus,
  onSwitchToAdmin,
}: RiderDashboardModalProps) {
  const [selectedRiderId, setSelectedRiderId] = useState(DELIVERY_RIDERS[0].id);
  const [onDuty, setOnDuty] = useState(true);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const activeRider = DELIVERY_RIDERS.find((r) => r.id === selectedRiderId) || DELIVERY_RIDERS[0];

  const deliveryOrders = orders.filter((o) => o.fulfillment === 'delivery');
  const riderActiveDrops = deliveryOrders.filter(
    (o) => o.status !== 'Delivered' && (!o.assignedRider || o.assignedRider === activeRider.name)
  );
  const riderCompletedDrops = deliveryOrders.filter(
    (o) => o.status === 'Delivered' && o.assignedRider === activeRider.name
  );
  const cashToSettle = deliveryOrders
    .filter(
      (o) =>
        o.assignedRider === activeRider.name &&
        o.paymentMethod === 'Cash on Delivery' &&
        o.paymentStatus === 'Collected by Rider'
    )
    .reduce((sum, o) => sum + o.total, 0);

  const toggleItems = (orderId: string) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const handleClaim = (orderId: string) => {
    onAssignRider(orderId, activeRider.name);
  };

  const handleStartDelivery = (orderId: string) => {
    onAssignRider(orderId, activeRider.name);
    onUpdateOrderStatus(orderId, 'Out for Delivery');
  };

  const handleCompleteDelivery = (order: OrderRecord) => {
    onAssignRider(order.id, activeRider.name);
    if (order.paymentMethod === 'Cash on Delivery') {
      onUpdatePaymentStatus(order.id, 'Collected by Rider');
    }
    onUpdateOrderStatus(order.id, 'Delivered');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-on-surface/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rider-dashboard-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl bg-surface border border-outline-variant shadow-2xl p-5 sm:p-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="rider-dashboard-title" className="font-headline text-headline-md text-on-surface">
              Delivery Rider Dashboard
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Claim routes, verify doorstep Cash on Delivery, and confirm deliveries
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToAdmin}
              className="px-3.5 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
            >
              Admin View
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close rider dashboard"
              className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Rider Selector & Shift Control */}
        <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                two_wheeler
              </span>
            </div>
            <div>
              <label htmlFor="active-rider-select" className="sr-only">
                Select Rider Profile
              </label>
              <select
                id="active-rider-select"
                value={selectedRiderId}
                onChange={(e) => setSelectedRiderId(e.target.value)}
                className="rounded-full bg-surface border border-outline-variant px-3.5 py-1.5 font-title text-title-md text-on-surface focus:outline-none focus:border-primary cursor-pointer"
              >
                {DELIVERY_RIDERS.map((rider) => (
                  <option key={rider.id} value={rider.id}>
                    {rider.name} — {rider.vehicle}
                  </option>
                ))}
              </select>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {activeRider.zone} • {activeRider.phone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOnDuty((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
              onDuty
                ? 'bg-primary text-on-primary'
                : 'bg-surface border border-outline-variant text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {onDuty ? 'check_circle' : 'pause_circle'}
            </span>
            <span>{onDuty ? 'On Duty — Accepting Drops' : 'On Break'}</span>
          </button>
        </div>

        {/* Rider Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5">
            <span className="block font-body text-body-sm text-on-surface-variant">Active Queue</span>
            <span className="font-mono text-headline-sm text-primary font-semibold tabular-nums">
              {riderActiveDrops.length}
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5">
            <span className="block font-body text-body-sm text-on-surface-variant">Delivered Today</span>
            <span className="font-mono text-headline-sm text-on-surface font-semibold tabular-nums">
              {riderCompletedDrops.length}
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5">
            <span className="block font-body text-body-sm text-on-surface-variant">COD Collected</span>
            <span className="font-mono text-headline-sm text-on-surface font-semibold tabular-nums">
              ${cashToSettle.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Active Delivery Queue */}
        <section className="flex flex-col gap-3">
          <h3 className="font-title text-title-md text-on-surface">
            Active Delivery Queue ({riderActiveDrops.length})
          </h3>

          {riderActiveDrops.length === 0 ? (
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-6 text-center font-body text-body-md text-on-surface-variant">
              No pending deliveries for {activeRider.name}. New delivery orders placed at checkout will appear here.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {riderActiveDrops.map((order) => {
                const isUnassigned = !order.assignedRider;
                const isCodDue =
                  order.paymentMethod === 'Cash on Delivery' &&
                  order.paymentStatus === 'Due on Delivery (COD)';
                const isExpanded = Boolean(expandedOrderIds[order.id]);

                return (
                  <div
                    key={order.id}
                    className="rounded-lg bg-surface border border-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-body-md text-primary font-semibold">#{order.id}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                            {order.status}
                          </span>
                          {isUnassigned && (
                            <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface font-label text-label-sm">
                              Unassigned
                            </span>
                          )}
                        </div>
                        <h4 className="font-title text-title-md text-on-surface mt-1">{order.customerName}</h4>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {order.deliveryAddress} • {order.customerPhone}
                        </p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-label-sm tabular-nums ${
                            isCodDue
                              ? 'bg-tertiary-container text-on-tertiary-container'
                              : 'bg-surface-container-low text-primary border border-outline-variant'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            {isCodDue ? 'payments' : 'verified'}
                          </span>
                          <span>
                            {isCodDue ? `Collect Cash: $${order.total.toFixed(2)}` : 'Paid Online'}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Expandable Items Checklist */}
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleItems(order.id)}
                        className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        <span>
                          {isExpanded
                            ? 'Hide bag checklist'
                            : `Inspect ${order.items.reduce((s, i) => s + i.quantity, 0)} bag items`}
                        </span>
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {isExpanded ? 'expand_less' : 'expand_more'}
                        </span>
                      </button>

                      {isExpanded && (
                        <ul className="mt-2 rounded-md bg-surface-container-low border border-outline-variant p-3 flex flex-col gap-1.5 text-body-sm">
                          {order.items.map((item) => (
                            <li key={item.productId} className="flex justify-between text-on-surface">
                              <span>
                                <span className="font-mono text-primary mr-2 tabular-nums">{item.quantity}×</span>
                                {item.name} ({item.unit})
                              </span>
                              <span className="font-mono tabular-nums">
                                ${(item.price * item.quantity).toFixed(2)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Action Controls */}
                    <div className="pt-2 border-t border-outline-variant/50 flex flex-wrap items-center justify-end gap-2">
                      {isUnassigned && (
                        <button
                          type="button"
                          disabled={!onDuty}
                          onClick={() => handleClaim(order.id)}
                          className="px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Claim Delivery
                        </button>
                      )}

                      {(order.status === 'Order Confirmed' || order.status === 'Packing Fresh Items') && (
                        <button
                          type="button"
                          disabled={!onDuty}
                          onClick={() => handleStartDelivery(order.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            local_shipping
                          </span>
                          <span>Pick Up &amp; Start Route</span>
                        </button>
                      )}

                      {order.status === 'Out for Delivery' && (
                        <button
                          type="button"
                          onClick={() => handleCompleteDelivery(order)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            check_circle
                          </span>
                          <span>
                            {isCodDue
                              ? `Confirm $${order.total.toFixed(2)} Cash & Deliver`
                              : 'Mark Delivered'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Completed Drops */}
        {riderCompletedDrops.length > 0 && (
          <section className="flex flex-col gap-2.5 pt-2 border-t border-outline-variant">
            <h3 className="font-title text-title-md text-on-surface">
              Completed Drops ({riderCompletedDrops.length})
            </h3>
            <div className="flex flex-col gap-2">
              {riderCompletedDrops.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg bg-surface-container-low border border-outline-variant px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-body-sm"
                >
                  <div>
                    <span className="font-mono text-primary font-semibold mr-2">#{order.id}</span>
                    <span className="text-on-surface font-medium">{order.customerName}</span>
                    <span className="text-on-surface-variant ml-2">• {order.deliveryAddress}</span>
                  </div>
                  <span className="font-mono text-primary tabular-nums">
                    ${order.total.toFixed(2)} ({order.paymentStatus})
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
