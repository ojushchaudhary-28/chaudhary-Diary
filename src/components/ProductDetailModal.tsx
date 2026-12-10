import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { DairyProduct, ProductVariant } from '../types/dairy';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: DairyProduct | null;
  onClose: () => void;
  onAddToCart: (product: DairyProduct, variant: ProductVariant, qty: number) => void;
  onStartSubscription: (product: DairyProduct, variant: ProductVariant) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onStartSubscription,
}: ProductDetailModalProps) {
  const [selectedSku, setSelectedSku] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.sku === selectedSku) ?? product.variants[0];

  const handleAdd = () => {
    onAddToCart(product, activeVariant, quantity);
    onClose();
  };

  const handleSubscribe = () => {
    onStartSubscription(product, activeVariant);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141B24]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-[#E2E6ED] rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white/90 border border-[#E2E6ED] text-[#141B24] hover:bg-[#F3F5F8] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image */}
        <div className="bg-[#F3F5F8] flex items-center justify-center min-h-[280px] md:min-h-[420px]">
          <ResilientImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#526071] mb-2">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.originHerd}</span>
            </div>

            <h3
              id="product-modal-title"
              className="font-display text-2xl font-semibold text-[#141B24] leading-tight mb-3"
            >
              {product.name}
            </h3>

            <p className="text-sm text-[#526071] leading-relaxed mb-5">
              {product.description}
            </p>

            {/* Nutritional & Batch Specifications */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-y border-[#E2E6ED] text-xs mb-5">
              <div>
                <dt className="text-[#526071]">Butterfat</dt>
                <dd className="font-medium text-[#141B24] tabular-nums mt-0.5">
                  {product.butterfat}
                </dd>
              </div>
              <div>
                <dt className="text-[#526071]">Protein</dt>
                <dd className="font-medium text-[#141B24] tabular-nums mt-0.5">
                  {product.protein}
                </dd>
              </div>
              <div>
                <dt className="text-[#526071]">Process</dt>
                <dd className="font-medium text-[#141B24] mt-0.5">
                  {product.pasteurization}
                </dd>
              </div>
              <div>
                <dt className="text-[#526071]">Freshness Window</dt>
                <dd className="font-medium text-[#141B24] mt-0.5">
                  {product.shelfLife}
                </dd>
              </div>
            </dl>

            {/* Variant Selector */}
            <div className="mb-5">
              <span className="block text-xs font-medium text-[#526071] mb-2">
                Select Size &amp; Vessel
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const isSelected = variant.sku === activeVariant.sku;
                  return (
                    <button
                      key={variant.sku}
                      type="button"
                      onClick={() => setSelectedSku(variant.sku)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'border-[#1B5E3F] bg-[#1B5E3F]/8 text-[#1B5E3F]'
                          : 'border-[#E2E6ED] bg-white text-[#141B24] hover:bg-[#F3F5F8]'
                      }`}
                    >
                      {variant.size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-semibold text-[#141B24] tabular-nums">
                  ${(activeVariant.price * quantity).toFixed(2)}
                </span>
                {activeVariant.bottleDeposit > 0 && (
                  <span className="ml-2 text-xs text-[#526071] tabular-nums">
                    + ${(activeVariant.bottleDeposit * quantity).toFixed(2)} refundable glass deposit
                  </span>
                )}
              </div>

              <div className="inline-flex items-center border border-[#E2E6ED] rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums text-[#141B24]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(12, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-9 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[42px]"
              >
                Add to Milk Crate
              </button>
              {product.subscribable && (
                <button
                  type="button"
                  onClick={handleSubscribe}
                  className="px-4 py-2.5 text-sm font-medium text-[#1B5E3F] bg-[#F3F5F8] hover:bg-[#E7ECEF] rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[42px]"
                >
                  Subscribe Daily
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
