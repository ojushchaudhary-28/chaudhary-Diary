import { useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { DairyLedgerView } from './components/DairyLedgerView';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StorefrontView } from './components/StorefrontView';
import {
  INITIAL_PRODUCTS,
  INITIAL_ROUTE_STOPS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_YIELD_BATCHES,
} from './data/dairyData';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import type {
  AppView,
  CartItem,
  DairyProduct,
  DeliveryRouteStop,
  MilkYieldBatch,
  OrderRecord,
  ProductVariant,
  RouteStopStatus,
  SubscriptionPlan,
} from './types/dairy';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<DairyProduct | null>(null);
  const [prefilledSubProduct, setPrefilledSubProduct] = useState<{
    productId: string;
    size: string;
  } | null>(null);

  const [products, setProducts] = useLocalStorageState<DairyProduct[]>(
    'oakhaven_products_v1',
    INITIAL_PRODUCTS,
  );
  const [cart, setCart] = useLocalStorageState<CartItem[]>('oakhaven_cart_v1', []);
  const [subscriptions, setSubscriptions] = useLocalStorageState<SubscriptionPlan[]>(
    'oakhaven_subs_v1',
    INITIAL_SUBSCRIPTIONS,
  );
  const [yieldBatches, setYieldBatches] = useLocalStorageState<MilkYieldBatch[]>(
    'oakhaven_yield_v1',
    INITIAL_YIELD_BATCHES,
  );
  const [routeStops, setRouteStops] = useLocalStorageState<DeliveryRouteStop[]>(
    'oakhaven_routes_v1',
    INITIAL_ROUTE_STOPS,
  );
  const [orders, setOrders] = useLocalStorageState<OrderRecord[]>('oakhaven_orders_v1', []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'storefront' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: DairyProduct, variant: ProductVariant, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.variantSku === variant.sku);
      if (existing) {
        return prev.map((item) =>
          item.variantSku === variant.sku
            ? { ...item, quantity: item.quantity + qty }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantSku: variant.sku,
          name: product.name,
          size: variant.size,
          price: variant.price,
          bottleDeposit: variant.bottleDeposit,
          quantity: qty,
          image: product.image,
        },
      ];
    });
  };

  const handleUpdateCartQty = (variantSku: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.variantSku === variantSku
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (variantSku: string) => {
    setCart((prev) => prev.filter((item) => item.variantSku !== variantSku));
  };

  const handleStartSubscriptionFromModal = (
    product: DairyProduct,
    variant: ProductVariant,
  ) => {
    setPrefilledSubProduct({ productId: product.id, size: variant.size });
    handleNavigate('storefront', 'subscriptions');
  };

  const handleCreateSubscription = (
    plan: Omit<SubscriptionPlan, 'id' | 'startDate' | 'bottlesOut' | 'status'>,
  ) => {
    const newId = `SUB-${Math.floor(1050 + Math.random() * 8900)}`;
    const today = new Date().toISOString().slice(0, 10);
    const created: SubscriptionPlan = {
      ...plan,
      id: newId,
      startDate: today,
      bottlesOut: plan.quantity,
      status: 'active',
    };
    setSubscriptions((prev) => [created, ...prev]);

    // Sync directly to Morning Route manifest
    const newStop: DeliveryRouteStop = {
      id: `RTE-${Math.floor(890 + Math.random() * 100)}`,
      customerName: plan.customerName,
      zone: plan.zone,
      address: plan.address,
      itemsSummary: `${plan.quantity}x ${plan.size} ${plan.productName}`,
      litersTotal: plan.size.includes('2 Liter')
        ? plan.quantity * 2
        : plan.size.includes('500')
          ? plan.quantity * 0.5
          : plan.quantity,
      slot: plan.slot,
      status: 'Scheduled',
      bottlesToCollect: plan.quantity,
      bottlesCollected: 0,
      orderType: 'Subscription',
    };
    setRouteStops((prev) => [newStop, ...prev]);
  };

  const handleToggleSubscriptionStatus = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === id
          ? { ...sub, status: sub.status === 'active' ? 'paused' : 'active' }
          : sub,
      ),
    );
  };

  const handleAdjustSubscriptionQty = (id: string, delta: number) => {
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === id ? { ...sub, quantity: Math.max(1, sub.quantity + delta) } : sub,
      ),
    );
  };

  const handleRemoveSubscription = (id: string) => {
    setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
  };

  const handlePlaceOrder = (
    orderInput: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>,
  ): OrderRecord => {
    const newOrder: OrderRecord = {
      ...orderInput,
      id: `${Math.floor(1040 + Math.random() * 8900)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };
    setOrders((prev) => [newOrder, ...prev]);

    // Decrement chilled inventory
    setProducts((prev) =>
      prev.map((prod) => ({
        ...prod,
        variants: prod.variants.map((variant) => {
          const orderedItem = orderInput.items.find((i) => i.variantSku === variant.sku);
          return orderedItem
            ? { ...variant, stock: Math.max(0, variant.stock - orderedItem.quantity) }
            : variant;
        }),
      })),
    );

    // Queue onto Morning Route Dispatch
    const totalBottles = orderInput.items.reduce(
      (sum, item) => sum + (item.bottleDeposit > 0 ? item.quantity : 0),
      0,
    );
    const totalLiters = orderInput.items.reduce((sum, item) => {
      if (item.size.includes('2 Liter')) return sum + item.quantity * 2;
      if (item.size.includes('500 ml') || item.size.includes('500 g'))
        return sum + item.quantity * 0.5;
      return sum + item.quantity;
    }, 0);

    const newStop: DeliveryRouteStop = {
      id: `RTE-${newOrder.id}`,
      customerName: orderInput.customerName,
      zone: orderInput.zone,
      address: orderInput.address,
      itemsSummary: orderInput.items
        .map((i) => `${i.quantity}x ${i.size} ${i.name}`)
        .join(' · '),
      litersTotal: Number(totalLiters.toFixed(1)),
      slot: 'morning',
      status: 'Scheduled',
      bottlesToCollect: totalBottles,
      bottlesCollected: 0,
      orderType: 'One-Time',
    };
    setRouteStops((prev) => [newStop, ...prev]);

    return newOrder;
  };

  const handleAddYieldBatch = (batch: Omit<MilkYieldBatch, 'id'>) => {
    const suffix = batch.session === 'Morning' ? 'AM' : 'PM';
    const compactDate = batch.date.replace(/-/g, '').slice(2);
    const id = `BCH-${compactDate}-${suffix}${Math.floor(10 + Math.random() * 89)}`;
    setYieldBatches((prev) => [{ ...batch, id }, ...prev]);
  };

  const handleToggleBatchQuality = (id: string) => {
    setYieldBatches((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, qualityStatus: b.qualityStatus === 'Passed' ? 'Hold' : 'Passed' }
          : b,
      ),
    );
  };

  const handleDeleteYieldBatch = (id: string) => {
    setYieldBatches((prev) => prev.filter((b) => b.id !== id));
  };

  const handleUpdateRouteStatus = (id: string, nextStatus: RouteStopStatus) => {
    setRouteStops((prev) =>
      prev.map((stop) => (stop.id === id ? { ...stop, status: nextStatus } : stop)),
    );
  };

  const handleAdjustBottlesCollected = (id: string, delta: number) => {
    setRouteStops((prev) =>
      prev.map((stop) =>
        stop.id === id
          ? {
              ...stop,
              bottlesCollected: Math.max(
                0,
                Math.min(stop.bottlesToCollect + 5, stop.bottlesCollected + delta),
              ),
            }
          : stop,
      ),
    );
  };

  const handleAdjustVariantStock = (productId: string, sku: string, delta: number) => {
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId
          ? {
              ...prod,
              variants: prod.variants.map((v) =>
                v.sku === sku ? { ...v, stock: Math.max(0, v.stock + delta) } : v,
              ),
            }
          : prod,
      ),
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBFD] text-[#141B24]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'storefront' ? (
          <StorefrontView
            products={products}
            subscriptions={subscriptions}
            onAddToCart={handleAddToCart}
            onInspectProduct={setInspectedProduct}
            onCreateSubscription={handleCreateSubscription}
            onToggleSubscriptionStatus={handleToggleSubscriptionStatus}
            onAdjustSubscriptionQty={handleAdjustSubscriptionQty}
            onRemoveSubscription={handleRemoveSubscription}
            onOpenLedger={() => handleNavigate('ledger')}
            prefilledSubProduct={prefilledSubProduct}
          />
        ) : (
          <DairyLedgerView
            yieldBatches={yieldBatches}
            routeStops={routeStops}
            orders={orders}
            products={products}
            onAddYieldBatch={handleAddYieldBatch}
            onToggleBatchQuality={handleToggleBatchQuality}
            onDeleteYieldBatch={handleDeleteYieldBatch}
            onUpdateRouteStatus={handleUpdateRouteStatus}
            onAdjustBottlesCollected={handleAdjustBottlesCollected}
            onAdjustVariantStock={handleAdjustVariantStock}
            onBackToStorefront={() => handleNavigate('storefront', 'top')}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E6ED] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#526071]">
          <div className="space-y-1">
            <span className="font-display text-sm font-semibold text-[#141B24]">
              Oakhaven Dairy
            </span>
            <p>
              Pasture-Raised A2 Milk &amp; Creamery · Morning Doorstep Delivery &amp; Glass Bottle
              Return
            </p>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('storefront', 'catalog')}
              className="hover:text-[#141B24] cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('storefront', 'subscriptions')}
              className="hover:text-[#141B24] cursor-pointer"
            >
              Subscriptions
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('ledger')}
              className="hover:text-[#141B24] cursor-pointer"
            >
              Dairy Ledger
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        key={inspectedProduct?.id ?? 'closed'}
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={handleAddToCart}
        onStartSubscription={handleStartSubscriptionFromModal}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
