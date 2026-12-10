import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  DELIVERY_ZONES,
  FREQUENCY_LABELS,
  HERO_DAIRY_IMAGE,
  SLOT_LABELS,
} from '../data/dairyData';
import type {
  DairyProduct,
  DeliveryFrequency,
  DeliverySlot,
  ProductCategory,
  ProductVariant,
  SubscriptionPlan,
} from '../types/dairy';
import { ResilientImage } from './ResilientImage';

interface StorefrontViewProps {
  products: DairyProduct[];
  subscriptions: SubscriptionPlan[];
  onAddToCart: (product: DairyProduct, variant: ProductVariant, qty?: number) => void;
  onInspectProduct: (product: DairyProduct) => void;
  onCreateSubscription: (plan: Omit<SubscriptionPlan, 'id' | 'startDate' | 'bottlesOut' | 'status'>) => void;
  onToggleSubscriptionStatus: (id: string) => void;
  onAdjustSubscriptionQty: (id: string, delta: number) => void;
  onRemoveSubscription: (id: string) => void;
  onOpenLedger: () => void;
  prefilledSubProduct?: { productId: string; size: string } | null;
}

const CATEGORY_TABS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'All Dairy' },
  { id: 'milk', label: 'Fresh Milk' },
  { id: 'butter_ghee', label: 'Butter & Ghee' },
  { id: 'cultured', label: 'Cultured Yogurt' },
  { id: 'cheese', label: 'Farm Cheese' },
];

export function StorefrontView({
  products,
  subscriptions,
  onAddToCart,
  onInspectProduct,
  onCreateSubscription,
  onToggleSubscriptionStatus,
  onAdjustSubscriptionQty,
  onRemoveSubscription,
  onOpenLedger,
  prefilledSubProduct,
}: StorefrontViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<Record<string, string>>(
    {},
  );
  const [recentlyAddedSku, setRecentlyAddedSku] = useState<string | null>(null);

  // Subscription Planner form state
  const subscribableProducts = products.filter((p) => p.subscribable);
  const [subProductId, setSubProductId] = useState<string>(
    prefilledSubProduct?.productId ?? subscribableProducts[0]?.id ?? '',
  );
  const [subSize, setSubSize] = useState<string>(prefilledSubProduct?.size ?? '');
  const [subQty, setSubQty] = useState(1);
  const [subFrequency, setSubFrequency] = useState<DeliveryFrequency>('daily');
  const [subSlot, setSubSlot] = useState<DeliverySlot>('early');
  const [subName, setSubName] = useState('');
  const [subZone, setSubZone] = useState<string>(DELIVERY_ZONES[0]);
  const [subAddress, setSubAddress] = useState('');
  const [subMessage, setSubMessage] = useState('');

  // Sync prefilled subscription selection when clicked from product card/modal
  useEffect(() => {
    if (prefilledSubProduct) {
      setSubProductId(prefilledSubProduct.productId);
      setSubSize(prefilledSubProduct.size);
    }
  }, [prefilledSubProduct]);

  const activeSubProduct =
    subscribableProducts.find((p) => p.id === subProductId) ?? subscribableProducts[0];
  const activeSubVariant =
    activeSubProduct?.variants.find((v) => v.size === subSize) ?? activeSubProduct?.variants[0];

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.originHerd.toLowerCase().includes(q) ||
      product.categoryLabel.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const handleQuickAdd = (product: DairyProduct, variant: ProductVariant) => {
    onAddToCart(product, variant, 1);
    setRecentlyAddedSku(variant.sku);
    window.setTimeout(() => {
      setRecentlyAddedSku((current) => (current === variant.sku ? null : current));
    }, 1200);
  };

  const handleSubscriptionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSubProduct || !activeSubVariant) return;
    if (!subName.trim() || !subAddress.trim()) {
      setSubMessage('Enter customer name and street address to activate delivery.');
      return;
    }

    onCreateSubscription({
      productId: activeSubProduct.id,
      productName: activeSubProduct.name,
      size: activeSubVariant.size,
      pricePerUnit: activeSubVariant.price,
      quantity: subQty,
      frequency: subFrequency,
      slot: subSlot,
      customerName: subName.trim(),
      zone: subZone,
      address: subAddress.trim(),
    });
    setSubName('');
    setSubAddress('');
    setSubMessage('Morning doorstep subscription activated and added to the delivery route.');
    window.setTimeout(() => setSubMessage(''), 4000);
  };

  return (
    <div id="top">
      {/* 1. Storefront Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-5">
              <p className="text-xs font-medium text-[#526071] tracking-wide">
                Pasture-Raised A2 Herd · Bottled at 04:30 AM · Returnable Glass
              </p>

              <h1
                className="font-display font-semibold text-[#141B24] leading-[1.08] tracking-tight"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.45rem)',
                  textWrap: 'balance',
                }}
              >
                Morning farm milk, bottled in chilled glass before dawn.
              </h1>

              <p className="text-base text-[#526071] leading-relaxed max-w-lg">
                Single-herd Jersey and Holstein dairy slow-pasteurized at 63 °C to preserve natural
                cream-top richness, delivered directly from Oakhaven pastures to your doorstep.
              </p>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>Shop Fresh Dairy</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#subscriptions"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#141B24] bg-white border border-[#E2E6ED] hover:bg-[#F3F5F8] rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
              >
                Schedule Morning Milk
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[300px] sm:min-h-[380px] lg:min-h-[440px]">
            <div className="w-full h-full rounded-2xl overflow-hidden border border-[#E2E6ED] bg-[#F3F5F8]">
              <ResilientImage
                src={HERO_DAIRY_IMAGE}
                alt="Wooden crate of chilled reusable glass bottles filled with Oakhaven Farm cream-top whole milk"
                fallbackTitle="Oakhaven Farm Morning Glass Bottles"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-Column Farm Proof Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#E2E6ED] bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E6ED]">
          <div className="p-5">
            <dt className="text-xs text-[#526071]">First Milking Dispatch</dt>
            <dd className="mt-1 text-2xl font-semibold text-[#141B24] tabular-nums">04:30 AM</dd>
          </div>
          <div className="p-5">
            <dt className="text-xs text-[#526071]">A2 Jersey Butterfat</dt>
            <dd className="mt-1 text-2xl font-semibold text-[#141B24] tabular-nums">4.8%</dd>
          </div>
          <div className="p-5">
            <dt className="text-xs text-[#526071]">Cold-Chain Bottling</dt>
            <dd className="mt-1 text-2xl font-semibold text-[#141B24] tabular-nums">3.8 °C</dd>
          </div>
          <div className="p-5">
            <dt className="text-xs text-[#526071]">Closed-Loop Glass</dt>
            <dd className="mt-1 text-2xl font-semibold text-[#141B24] tabular-nums">100%</dd>
          </div>
        </div>
      </section>

      {/* 2. Featured Dairy Catalog */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E6ED]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#526071] mb-1.5">
              Daily Creamery Release · Harvested Today
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#141B24] tracking-tight">
              Farm-Fresh Dairy Catalog
            </h2>
          </div>

          {/* Filter Tabs & Search Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F3F5F8] border border-[#E2E6ED] rounded-lg overflow-x-auto">
              {CATEGORY_TABS.map((tab) => {
                const isActive = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#141B24] shadow-xs'
                        : 'text-[#526071] hover:text-[#141B24]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#526071] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search milk, ghee, herd..."
                aria-label="Search dairy products"
                className="w-full sm:w-52 pl-9 pr-3 py-2 text-sm bg-white border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
              />
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-white border border-[#E2E6ED] rounded-xl">
            <p className="text-sm font-medium text-[#141B24]">No dairy items match your search.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-3 px-4 py-2 text-xs font-medium text-[#1B5E3F] border border-[#E2E6ED] rounded-lg hover:bg-[#F3F5F8] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const selectedSku =
                selectedVariantByProduct[product.id] ?? product.variants[0].sku;
              const activeVariant =
                product.variants.find((v) => v.sku === selectedSku) ?? product.variants[0];
              const isJustAdded = recentlyAddedSku === activeVariant.sku;

              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#E2E6ED] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                >
                  {/* 4:3 Image Frame */}
                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    className="block w-full aspect-[4/3] bg-[#F3F5F8] overflow-hidden text-left cursor-pointer"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#526071] mb-1.5">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{product.butterfat} Fat</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeVariant.stock} Left</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectProduct(product)}
                        className="text-left cursor-pointer group"
                      >
                        <h3 className="text-base font-semibold text-[#141B24] group-hover:text-[#1B5E3F] transition-colors">
                          {product.name}
                        </h3>
                      </button>

                      <p className="text-xs text-[#526071] mt-1 line-clamp-2 leading-relaxed">
                        {product.originHerd} — {product.pasteurization}.
                      </p>

                      {/* Variant Size Buttons */}
                      <div className="flex flex-wrap gap-1.5 mt-3.5">
                        {product.variants.map((variant) => {
                          const isSelected = variant.sku === activeVariant.sku;
                          return (
                            <button
                              key={variant.sku}
                              type="button"
                              onClick={() =>
                                setSelectedVariantByProduct((prev) => ({
                                  ...prev,
                                  [product.id]: variant.sku,
                                }))
                              }
                              className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                                isSelected
                                  ? 'border-[#1B5E3F] bg-[#1B5E3F]/8 text-[#1B5E3F] font-medium'
                                  : 'border-[#E2E6ED] text-[#526071] hover:text-[#141B24]'
                              }`}
                            >
                              {variant.size}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E6ED] flex items-center justify-between gap-3">
                      <div>
                        <span className="text-base font-semibold text-[#141B24] tabular-nums">
                          ${activeVariant.price.toFixed(2)}
                        </span>
                        {activeVariant.bottleDeposit > 0 && (
                          <span className="block text-[11px] text-[#526071] tabular-nums">
                            +${activeVariant.bottleDeposit.toFixed(2)} glass deposit
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          className="px-3 py-2 text-xs font-medium text-[#526071] hover:text-[#141B24] border border-[#E2E6ED] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product, activeVariant)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[36px] ${
                            isJustAdded
                              ? 'bg-[#144830] text-white'
                              : 'bg-[#1B5E3F] hover:bg-[#144830] text-white'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <span>Add to Crate</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Morning Doorstep Subscription Planner */}
      <section
        id="subscriptions"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E6ED]"
      >
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-medium text-[#526071] mb-1.5">
            Standing Morning Route · Pause Anytime
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#141B24] tracking-tight">
            Morning Milk Subscriptions
          </h2>
          <p className="text-sm text-[#526071] mt-2 leading-relaxed">
            Set a recurring glass-bottle schedule. Leave empty rinsed bottles on your porch and
            our route driver swaps them fresh before breakfast.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Subscription Builder Form */}
          <form
            onSubmit={handleSubscriptionSubmit}
            className="lg:col-span-5 bg-white border border-[#E2E6ED] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#141B24]">
              <CalendarClock className="w-4 h-4 text-[#1B5E3F]" />
              <span>Configure Recurring Delivery</span>
            </div>

            <div>
              <label className="block text-xs text-[#526071] mb-1">Dairy Product</label>
              <select
                value={activeSubProduct?.id ?? ''}
                onChange={(e) => {
                  const nextProd = subscribableProducts.find((p) => p.id === e.target.value);
                  setSubProductId(e.target.value);
                  setSubSize(nextProd?.variants[0]?.size ?? '');
                }}
                className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg bg-white focus:outline-none focus:border-[#1B5E3F]"
              >
                {subscribableProducts.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#526071] mb-1">Bottle Size</label>
                <select
                  value={activeSubVariant?.size ?? ''}
                  onChange={(e) => setSubSize(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg bg-white focus:outline-none focus:border-[#1B5E3F]"
                >
                  {activeSubProduct?.variants.map((v) => (
                    <option key={v.sku} value={v.size}>
                      {v.size} (${v.price.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#526071] mb-1">Bottles per Drop</label>
                <div className="flex items-center border border-[#E2E6ED] rounded-lg h-[38px]">
                  <button
                    type="button"
                    onClick={() => setSubQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease subscription quantity"
                    className="w-10 h-full inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="flex-1 text-center text-sm font-medium tabular-nums">
                    {subQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubQty((q) => Math.min(10, q + 1))}
                    aria-label="Increase subscription quantity"
                    className="w-10 h-full inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#526071] mb-1.5">Delivery Cadence</label>
              <div className="grid grid-cols-2 gap-2">
                {(['daily', 'alternate', 'weekdays', 'weekends'] as DeliveryFrequency[]).map(
                  (freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setSubFrequency(freq)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        subFrequency === freq
                          ? 'border-[#1B5E3F] bg-[#1B5E3F]/8 text-[#1B5E3F]'
                          : 'border-[#E2E6ED] text-[#526071] hover:text-[#141B24]'
                      }`}
                    >
                      {FREQUENCY_LABELS[freq]}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#526071] mb-1.5">Morning Time Window</label>
              <div className="grid grid-cols-2 gap-2">
                {(['early', 'morning'] as DeliverySlot[]).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSubSlot(slot)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                      subSlot === slot
                        ? 'border-[#1B5E3F] bg-[#1B5E3F]/8 text-[#1B5E3F]'
                        : 'border-[#E2E6ED] text-[#526071] hover:text-[#141B24]'
                    }`}
                  >
                    {SLOT_LABELS[slot]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#526071] mb-1">Customer Name</label>
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="Hannah Lin"
                  className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#526071] mb-1">Route Zone</label>
                <select
                  value={subZone}
                  onChange={(e) => setSubZone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg bg-white focus:outline-none focus:border-[#1B5E3F]"
                >
                  {DELIVERY_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#526071] mb-1">Doorstep Address</label>
              <input
                type="text"
                value={subAddress}
                onChange={(e) => setSubAddress(e.target.value)}
                placeholder="142 Maple Grove Street"
                className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
              />
            </div>

            {subMessage && (
              <p className="text-xs text-[#1B5E3F] bg-[#1B5E3F]/8 border border-[#1B5E3F]/20 rounded-lg px-3 py-2">
                {subMessage}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors cursor-pointer min-h-[42px]"
            >
              Activate Standing Order · $
              {((activeSubVariant?.price ?? 0) * subQty).toFixed(2)} / drop
            </button>
          </form>

          {/* Active Subscriptions List */}
          <div className="lg:col-span-7 bg-white border border-[#E2E6ED] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E6ED] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#141B24]">
                Active Morning Subscriptions ({subscriptions.length})
              </h3>
              <span className="text-xs text-[#526071]">Saved locally · Instant route sync</span>
            </div>

            {subscriptions.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#526071]">
                No standing milk subscriptions yet. Configure a morning schedule on the left to add
                your first household drop.
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E6ED]">
                {subscriptions.map((sub) => (
                  <li
                    key={sub.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#526071]">
                        <span className="font-mono text-[#141B24]">{sub.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{sub.zone}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium ${
                            sub.status === 'active' ? 'text-[#16A34A]' : 'text-[#D97706]'
                          }`}
                        >
                          {sub.status === 'active' ? 'Active Route' : 'Paused'}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-[#141B24]">
                        {sub.customerName} — {sub.quantity}x {sub.productName} ({sub.size})
                      </h4>
                      <p className="text-xs text-[#526071]">
                        {FREQUENCY_LABELS[sub.frequency]} · {SLOT_LABELS[sub.slot]} · {sub.address}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center border border-[#E2E6ED] rounded-lg">
                        <button
                          type="button"
                          onClick={() => onAdjustSubscriptionQty(sub.id, -1)}
                          aria-label="Decrease bottle count"
                          className="w-8 h-8 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums">
                          {sub.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustSubscriptionQty(sub.id, 1)}
                          aria-label="Increase bottle count"
                          className="w-8 h-8 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleSubscriptionStatus(sub.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E2E6ED] rounded-lg text-[#141B24] hover:bg-[#F3F5F8] whitespace-nowrap cursor-pointer min-h-[34px]"
                      >
                        {sub.status === 'active' ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Resume</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveSubscription(sub.id)}
                        aria-label={`Cancel subscription ${sub.id}`}
                        className="w-8 h-8 inline-flex items-center justify-center border border-[#E2E6ED] rounded-lg text-[#526071] hover:text-[#DC2626] hover:border-[#DC2626]/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 4. Our Farm & Cold-Chain Story */}
      <section
        id="our-farm"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E6ED]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-[#526071]">
              Oakhaven Farmstead · Est. 1921
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#141B24] tracking-tight">
              Rotational pastures, low-temperature vat pasteurization, and farm ledger transparency.
            </h2>
            <p className="text-sm text-[#526071] leading-relaxed">
              Every bottle carries the exact milking batch from our Jersey, Guernsey, and Holstein
              herds. Farm managers log butterfat, SNF, chiller temperatures, and morning route
              returns directly in the Dairy Ledger.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenLedger}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1B5E3F] bg-white border border-[#E2E6ED] hover:bg-[#F3F5F8] rounded-lg transition-colors cursor-pointer"
              >
                <span>Open Farm Dairy Ledger</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-5 bg-white border border-[#E2E6ED] rounded-xl space-y-2">
              <span className="font-mono text-xs text-[#526071]">01. Vat Process</span>
              <h3 className="text-base font-semibold text-[#141B24]">63 °C Slow Pasteurized</h3>
              <p className="text-xs text-[#526071] leading-relaxed">
                Gentle batch heating preserves natural whey enzymes, sweet flavor, and a rich
                un-homogenized cream top.
              </p>
            </div>
            <div className="p-5 bg-white border border-[#E2E6ED] rounded-xl space-y-2">
              <span className="font-mono text-xs text-[#526071]">02. Grazing Feed</span>
              <h3 className="text-base font-semibold text-[#141B24]">100% Clover &amp; Grass</h3>
              <p className="text-xs text-[#526071] leading-relaxed">
                127 milking cows rotated across multi-species ryegrass and clover paddocks with zero
                synthetic hormones.
              </p>
            </div>
            <div className="p-5 bg-white border border-[#E2E6ED] rounded-xl space-y-2">
              <span className="font-mono text-xs text-[#526071]">03. Zero Waste</span>
              <h3 className="text-base font-semibold text-[#141B24]">Sterilized Glass Loop</h3>
              <p className="text-xs text-[#526071] leading-relaxed">
                Returned doorstep glass bottles are caustic-washed at 82 °C, inspected, and refilled
                up to 45 cycles.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
