import { FormEvent, useState } from 'react';
import { DELIVERY_RIDERS, HERO_BANNER_IMAGE } from '../data/catalog';
import { OrderRecord, OrderStatus, PaymentStatus, Product, ProductCategory } from '../types';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
  products: Product[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onAssignRider: (orderId: string, riderName: string) => void;
  onUpdatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onToggleWeeklyDeal: (productId: string) => void;
  onAddProduct: (product: Product) => void;
  onResetDemoData: () => void;
  onSwitchToRider: () => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'Order Confirmed',
  'Packing Fresh Items',
  'Out for Delivery',
  'Ready for Pickup',
  'Delivered',
];

const CATEGORIES: ProductCategory[] = ['Grocery', 'Fruits', 'Vegetables', 'Household Items'];

export function AdminDashboardModal({
  isOpen,
  onClose,
  orders,
  products,
  onUpdateOrderStatus,
  onAssignRider,
  onUpdatePaymentStatus,
  onAdjustStock,
  onToggleWeeklyDeal,
  onAddProduct,
  onResetDemoData,
  onSwitchToRider,
}: AdminDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory'>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'delivered'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Fruits');
  const [newUnit, setNewUnit] = useState('500g pack');
  const [newPrice, setNewPrice] = useState('4.49');
  const [newStock, setNewStock] = useState('20');

  if (!isOpen) return null;

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrderCount = orders.filter((o) => o.status !== 'Delivered').length;
  const pendingCodAmount = orders
    .filter((o) => o.paymentStatus === 'Due on Delivery (COD)')
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 15).length;

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'active') return o.status !== 'Delivered';
    if (orderFilter === 'delivered') return o.status === 'Delivered';
    return true;
  });

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(0.5, Number.parseFloat(newPrice) || 4.49);
    const parsedStock = Math.max(1, Number.parseInt(newStock, 10) || 20);
    if (!newName.trim()) return;

    const created: Product = {
      id: `prod-custom-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      description: `Fresh ${newCategory.toLowerCase()} selection • ${newUnit.trim() || 'Standard pack'}`,
      unit: newUnit.trim() || 'Standard pack',
      price: Number(parsedPrice.toFixed(2)),
      badge: { label: 'New Arrival', tone: 'secondary' },
      imageUrl: HERO_BANNER_IMAGE,
      origin: 'Oak Street Fresh Selection',
      highlights: ['Selected daily by FreshMart buyers', 'Guaranteed freshness'],
      nutritionOrDetails: 'Freshly stocked at FreshMart Oak Street.',
      stock: parsedStock,
      isWeeklyDeal: false,
    };

    onAddProduct(created);
    setNewName('');
    setNewPrice('4.49');
    setNewStock('20');
    setShowAddForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-on-surface/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dashboard-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-surface border border-outline-variant shadow-2xl p-5 sm:p-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="admin-dashboard-title" className="font-headline text-headline-md text-on-surface">
              Admin Dashboard — FreshMart Oak Street
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Manage orders, assign delivery riders, track COD settlement, and update live catalog stock
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToRider}
              className="px-3.5 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
            >
              Rider View
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin dashboard"
              className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
            <span className="block font-body text-body-sm text-on-surface-variant">Gross Orders</span>
            <span className="font-mono text-headline-sm text-primary font-semibold tabular-nums">
              ${totalRevenue.toFixed(2)}
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
            <span className="block font-body text-body-sm text-on-surface-variant">Active Orders</span>
            <span className="font-mono text-headline-sm text-on-surface font-semibold tabular-nums">
              {activeOrderCount}
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
            <span className="block font-body text-body-sm text-on-surface-variant">Pending COD</span>
            <span className="font-mono text-headline-sm text-on-surface font-semibold tabular-nums">
              ${pendingCodAmount.toFixed(2)}
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
            <span className="block font-body text-body-sm text-on-surface-variant">Low Stock Alerts</span>
            <span className="font-mono text-headline-sm text-on-surface font-semibold tabular-nums">
              {lowStockCount} {lowStockCount === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-3">
          <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-surface-container-low border border-outline-variant">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-1.5 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Orders &amp; Dispatch ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-1.5 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                activeTab === 'inventory'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Catalog &amp; Stock ({products.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onResetDemoData}
            className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Reset Demo Data
          </button>
        </div>

        {activeTab === 'orders' ? (
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {(['all', 'active', 'delivered'] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setOrderFilter(filter)}
                    className={`px-3 py-1 rounded-full font-label text-label-sm capitalize transition-colors cursor-pointer ${
                      orderFilter === filter
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-6 text-center font-body text-body-md text-on-surface-variant">
                No orders match this filter.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-body-md text-primary font-semibold">#{order.id}</span>
                          <span className="font-title text-title-md text-on-surface">{order.customerName}</span>
                          <span className="font-body text-body-sm text-on-surface-variant">
                            • {order.fulfillment === 'delivery' ? 'Delivery' : 'Store Pickup'}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                          {order.deliveryAddress} • {order.items.reduce((sum, i) => sum + i.quantity, 0)} items •{' '}
                          <span className="font-mono text-on-surface font-semibold tabular-nums">
                            ${order.total.toFixed(2)}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {order.paymentMethod === 'Cash on Delivery' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePaymentStatus(
                                order.id,
                                order.paymentStatus === 'Collected by Rider'
                                  ? 'Due on Delivery (COD)'
                                  : 'Collected by Rider'
                              )
                            }
                            className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                              order.paymentStatus === 'Collected by Rider'
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-tertiary-container text-on-tertiary-container'
                            }`}
                          >
                            {order.paymentStatus}
                          </button>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                            {order.paymentStatus}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-outline-variant/50">
                      <div>
                        <label
                          htmlFor={`admin-status-${order.id}`}
                          className="block font-body text-body-sm text-on-surface-variant mb-1"
                        >
                          Fulfillment Status
                        </label>
                        <select
                          id={`admin-status-${order.id}`}
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className="w-full rounded-full bg-surface border border-outline-variant px-3.5 py-2 font-label text-label-sm text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      {order.fulfillment === 'delivery' && (
                        <div>
                          <label
                            htmlFor={`admin-rider-${order.id}`}
                            className="block font-body text-body-sm text-on-surface-variant mb-1"
                          >
                            Assigned Delivery Rider
                          </label>
                          <select
                            id={`admin-rider-${order.id}`}
                            value={order.assignedRider || ''}
                            onChange={(e) => onAssignRider(order.id, e.target.value)}
                            className="w-full rounded-full bg-surface border border-outline-variant px-3.5 py-2 font-label text-label-sm text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                          >
                            <option value="">Unassigned (Open to claim)</option>
                            {DELIVERY_RIDERS.map((rider) => (
                              <option key={rider.id} value={rider.name}>
                                {rider.name} ({rider.zone})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-title text-title-md text-on-surface">Live Catalog &amp; Stock Control</h3>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {showAddForm ? 'close' : 'add'}
                </span>
                <span>{showAddForm ? 'Cancel' : 'Add Product'}</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddSubmit}
                className="rounded-lg bg-surface-container-low border border-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
              >
                <div className="sm:col-span-2 lg:col-span-2">
                  <label htmlFor="new-prod-name" className="block font-label text-label-sm text-on-surface mb-1">
                    Product Name
                  </label>
                  <input
                    id="new-prod-name"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Organic Honeycrisp Apples"
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label htmlFor="new-prod-cat" className="block font-label text-label-sm text-on-surface mb-1">
                    Category
                  </label>
                  <select
                    id="new-prod-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="new-prod-price" className="block font-label text-label-sm text-on-surface mb-1">
                    Price ($)
                  </label>
                  <input
                    id="new-prod-price"
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-mono text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label htmlFor="new-prod-stock" className="block font-label text-label-sm text-on-surface mb-1">
                      Stock
                    </label>
                    <input
                      id="new-prod-stock"
                      type="number"
                      min="1"
                      required
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className="w-full rounded-md bg-surface border border-outline-variant px-3 py-2 font-mono text-body-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Save
                  </button>
                </div>
                <div className="sm:col-span-2 lg:col-span-5">
                  <label htmlFor="new-prod-unit" className="block font-label text-label-sm text-on-surface mb-1">
                    Pack / Unit Label
                  </label>
                  <input
                    id="new-prod-unit"
                    type="text"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="e.g. 1 kg bag"
                    className="w-full sm:w-64 rounded-md bg-surface border border-outline-variant px-3 py-1.5 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </form>
            )}

            <div className="rounded-lg border border-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="bg-surface-container-low border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                  <tr>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-4">Aisle</th>
                    <th className="py-2.5 px-4 text-right">Price</th>
                    <th className="py-2.5 px-4 text-center">Weekly Deal</th>
                    <th className="py-2.5 px-4 text-right">Stock Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50 font-body text-body-sm">
                  {products.map((item) => (
                    <tr key={item.id} className="bg-surface">
                      <td className="py-2.5 px-4 text-on-surface font-medium">{item.name}</td>
                      <td className="py-2.5 px-4 text-on-surface-variant">{item.category}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-primary">
                        ${item.price.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleWeeklyDeal(item.id)}
                          className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                            item.isWeeklyDeal
                              ? 'bg-tertiary-container text-on-tertiary-container'
                              : 'bg-surface-container-low border border-outline-variant text-on-surface-variant'
                          }`}
                        >
                          {item.isWeeklyDeal ? 'Deal Active' : 'Standard'}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAdjustStock(item.id, -1)}
                            aria-label={`Decrease stock for ${item.name}`}
                            className="w-7 h-7 rounded-full border border-outline-variant bg-surface-container-low hover:border-primary flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span
                            className={`min-w-[44px] text-center font-mono tabular-nums ${
                              item.stock <= 10 ? 'text-error font-semibold' : 'text-on-surface'
                            }`}
                          >
                            {item.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustStock(item.id, 5)}
                            aria-label={`Restock 5 units for ${item.name}`}
                            className="px-2 h-7 rounded-full border border-outline-variant bg-surface-container-low hover:border-primary font-mono text-body-sm cursor-pointer"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
