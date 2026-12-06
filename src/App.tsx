import { useEffect, useMemo, useState } from 'react';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { CartDrawer } from './components/CartDrawer';
import { CategorySection } from './components/CategorySection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { ProductModal } from './components/ProductModal';
import { ProductSection } from './components/ProductSection';
import { RiderDashboardModal } from './components/RiderDashboardModal';
import { SignInModal } from './components/SignInModal';
import { INITIAL_CART_ITEMS, INITIAL_ORDERS, PRODUCTS } from './data/catalog';
import {
  CartItem,
  CustomerProfile,
  FilterCategory,
  FulfillmentMethod,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
} from './types';

const STORAGE_PRODUCTS_KEY = 'freshmart_products_v4';
const STORAGE_CART_KEY = 'freshmart_cart_v4';
const STORAGE_ORDERS_KEY = 'freshmart_orders_v4';
const STORAGE_CUSTOMER_KEY = 'freshmart_customer_v4';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('delivery');

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (saved) return JSON.parse(saved) as Product[];
    } catch {
      // Ignore storage read errors
    }
    return PRODUCTS;
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_CART_ITEMS;
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      if (saved) return JSON.parse(saved) as OrderRecord[];
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_ORDERS;
  });

  const [customer, setCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOMER_KEY);
      if (saved) return JSON.parse(saved) as CustomerProfile;
    } catch {
      // Ignore storage read errors
    }
    return null;
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isRiderOpen, setIsRiderOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(INITIAL_ORDERS[0].id);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage write errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage write errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (customer) {
        localStorage.setItem(STORAGE_CUSTOMER_KEY, JSON.stringify(customer));
      } else {
        localStorage.removeItem(STORAGE_CUSTOMER_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [customer]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
        setIsTrackingOpen(false);
        setIsSignInOpen(false);
        setIsAdminOpen(false);
        setIsRiderOpen(false);
        setInspectedProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeFilter === 'All' || product.category === activeFilter;
      const matchesDeals = !dealsOnly || Boolean(product.isWeeklyDeal);
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesDeals && matchesQuery;
    });
  }, [products, activeFilter, dealsOnly, searchQuery]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (category: FilterCategory) => {
    setDealsOnly(false);
    setActiveFilter(category);
    scrollToSection('products');
  };

  const handleShopWeeklyDeals = () => {
    setActiveFilter('All');
    setDealsOnly(true);
    scrollToSection('products');
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      setActiveFilter('All');
      setDealsOnly(false);
    }
  };

  const handleSearchSubmit = () => {
    setActiveFilter('All');
    setDealsOnly(false);
    scrollToSection('products');
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, quantity) }];
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product?.stock ?? 99;
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(maxStock, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handlePlaceOrder = (newOrder: OrderRecord) => {
    // Decrement product inventory for placed order items
    setProducts((prev) =>
      prev.map((prod) => {
        const ordered = newOrder.items.find((item) => item.productId === prod.id);
        if (!ordered) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - ordered.quantity) };
      })
    );
    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    setSelectedOrderId(newOrder.id);
    setIsCartOpen(false);
    setIsTrackingOpen(true);
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: nextStatus,
              estimatedTime:
                nextStatus === 'Delivered'
                  ? 'Delivered'
                  : nextStatus === 'Out for Delivery'
                  ? 'On the way now'
                  : nextStatus === 'Ready for Pickup'
                  ? 'Ready at Oak Street counter'
                  : order.estimatedTime,
            }
          : order
      )
    );
  };

  const handleAssignRider = (orderId: string, riderName: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, assignedRider: riderName || undefined } : order
      )
    );
  };

  const handleUpdatePaymentStatus = (orderId: string, paymentStatus: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, paymentStatus } : order))
    );
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId ? { ...prod, stock: Math.max(0, prod.stock + delta) } : prod
      )
    );
  };

  const handleToggleWeeklyDeal = (productId: string) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id !== productId) return prod;
        const nextDeal = !prod.isWeeklyDeal;
        return {
          ...prod,
          isWeeklyDeal: nextDeal,
          badge: nextDeal
            ? prod.badge || { label: 'Weekly Deal', tone: 'tertiary' }
            : prod.badge?.label === 'Weekly Deal'
            ? undefined
            : prod.badge,
        };
      })
    );
  };

  const handleAddProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleResetDemoData = () => {
    setProducts(PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCartItems(INITIAL_CART_ITEMS);
    setSelectedOrderId(INITIAL_ORDERS[0].id);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrackOrder={() => setIsTrackingOpen(true)}
        onOpenSignIn={() => setIsSignInOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenRider={() => setIsRiderOpen(true)}
        onNavigateSection={scrollToSection}
        customer={customer}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-10">
        <HeroSection
          onShopWeeklyDeals={handleShopWeeklyDeals}
          onBrowseAisles={() => scrollToSection('categories')}
          selectedFulfillment={fulfillment}
          onSelectFulfillment={(method) => {
            setFulfillment(method);
            setIsCartOpen(true);
          }}
        />

        <CategorySection
          activeCategory={activeFilter}
          onSelectCategory={handleSelectCategory}
        />

        <ProductSection
          products={filteredProducts}
          cartItems={cartItems}
          activeFilter={activeFilter}
          dealsOnly={dealsOnly}
          searchQuery={searchQuery}
          onSelectFilter={setActiveFilter}
          onToggleDealsOnly={setDealsOnly}
          onClearFilters={() => {
            setSearchQuery('');
            setActiveFilter('All');
            setDealsOnly(false);
          }}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onUpdateQuantity={handleUpdateQuantity}
          onInspectProduct={(product) => setInspectedProduct(product)}
        />
      </main>

      <Footer
        onOpenOffers={() => scrollToSection('offers')}
        onOpenTrackOrder={() => setIsTrackingOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenRider={() => setIsRiderOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        products={products}
        cartItems={cartItems}
        fulfillment={fulfillment}
        onChangeFulfillment={setFulfillment}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        customer={customer}
        onPlaceOrder={handlePlaceOrder}
      />

      <ProductModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <OrderTrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        orders={orders}
        selectedOrderId={selectedOrderId}
        onSelectOrder={setSelectedOrderId}
      />

      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        customer={customer}
        onSignIn={setCustomer}
        onSignOut={() => setCustomer(null)}
        onOpenMyOrders={() => setIsTrackingOpen(true)}
      />

      <AdminDashboardModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        orders={orders}
        products={products}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onAssignRider={handleAssignRider}
        onUpdatePaymentStatus={handleUpdatePaymentStatus}
        onAdjustStock={handleAdjustStock}
        onToggleWeeklyDeal={handleToggleWeeklyDeal}
        onAddProduct={handleAddProduct}
        onResetDemoData={handleResetDemoData}
        onSwitchToRider={() => {
          setIsAdminOpen(false);
          setIsRiderOpen(true);
        }}
      />

      <RiderDashboardModal
        isOpen={isRiderOpen}
        onClose={() => setIsRiderOpen(false)}
        orders={orders}
        onAssignRider={handleAssignRider}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdatePaymentStatus={handleUpdatePaymentStatus}
        onSwitchToAdmin={() => {
          setIsRiderOpen(false);
          setIsAdminOpen(true);
        }}
      />
    </div>
  );
}
