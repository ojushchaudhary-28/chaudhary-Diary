import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { DELIVERY_ZONES } from '../data/dairyData';
import type { CartItem, OrderRecord } from '../types/dairy';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (variantSku: string, delta: number) => void;
  onRemoveItem: (variantSku: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => OrderRecord;
}

const FREE_DELIVERY_THRESHOLD = 25;
const STANDARD_DELIVERY_FEE = 2.5;

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState<string>(DELIVERY_ZONES[0]);
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'Monthly Statement'>(
    'Cash on Delivery',
  );
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const bottleDepositTotal = items.reduce(
    (sum, item) => sum + item.bottleDeposit * item.quantity,
    0,
  );
  const deliveryFee =
    items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const totalAmount = subtotal + bottleDepositTotal + deliveryFee;
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please enter your name, phone number, and street address.');
      return;
    }
    setFormError('');
    const created = onPlaceOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      zone,
      paymentMethod,
      items,
      subtotal,
      bottleDepositTotal,
      deliveryFee,
      totalAmount,
      deliveryNotes: deliveryNotes.trim(),
    });
    setConfirmedOrder(created);
    onClearCart();
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setFormError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141B24]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Milk Crate and Checkout"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full border-l border-[#E2E6ED] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E2E6ED] flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141B24]">
              {confirmedOrder ? 'Order Confirmed' : 'Your Milk Crate'}
            </h2>
            <p className="text-xs text-[#526071] mt-0.5">
              Chilled morning dispatch · Free delivery over ${FREE_DELIVERY_THRESHOLD.toFixed(0)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Milk Crate"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E2E6ED] text-[#526071] hover:text-[#141B24] hover:bg-[#F3F5F8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div className="p-5 bg-[#F3F5F8] border border-[#E2E6ED] rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-[#1B5E3F]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-semibold">
                    Order #{confirmedOrder.id} Confirmed — Scheduled for Morning Route
                  </span>
                </div>
                <p className="text-xs text-[#526071] leading-relaxed">
                  Your crate has been queued in the {confirmedOrder.zone} morning route. Leave
                  empty rinsed glass bottles on your doorstep to credit future deposits.
                </p>
              </div>

              <div className="border border-[#E2E6ED] rounded-xl p-4 space-y-3 text-sm">
                <div className="flex justify-between text-xs text-[#526071]">
                  <span>Customer</span>
                  <span className="font-medium text-[#141B24]">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between text-xs text-[#526071]">
                  <span>Address</span>
                  <span className="font-medium text-[#141B24] text-right max-w-[60%]">
                    {confirmedOrder.address} ({confirmedOrder.zone})
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#526071]">
                  <span>Payment</span>
                  <span className="font-medium text-[#141B24]">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="pt-3 border-t border-[#E2E6ED] space-y-1.5">
                  {confirmedOrder.items.map((item) => (
                    <div key={item.variantSku} className="flex justify-between text-xs">
                      <span className="text-[#141B24]">
                        {item.quantity}x {item.name} ({item.size})
                      </span>
                      <span className="tabular-nums font-medium text-[#141B24]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#E2E6ED] flex justify-between font-semibold text-[#141B24]">
                  <span>Total Due</span>
                  <span className="tabular-nums">${confirmedOrder.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors cursor-pointer"
              >
                Continue Browsing Dairy
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F3F5F8] flex items-center justify-center text-[#526071]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-[#141B24]">Your milk crate is empty</h3>
              <p className="text-sm text-[#526071] max-w-xs mx-auto">
                Add morning-bottled milk, cultured butter, or strained farm yogurt to schedule
                doorstep delivery.
              </p>
            </div>
          ) : (
            <>
              {/* Free Delivery Notice */}
              <div className="p-3.5 bg-[#F3F5F8] rounded-xl border border-[#E2E6ED] text-xs text-[#141B24]">
                {amountToFreeDelivery > 0 ? (
                  <span>
                    Add{' '}
                    <strong className="tabular-nums">${amountToFreeDelivery.toFixed(2)}</strong>{' '}
                    more for complimentary doorstep cold-crate delivery.
                  </span>
                ) : (
                  <span className="font-medium text-[#1B5E3F]">
                    Complimentary doorstep cold-crate delivery unlocked.
                  </span>
                )}
              </div>

              {/* Line Items */}
              <ul className="divide-y divide-[#E2E6ED]">
                {items.map((item) => (
                  <li key={item.variantSku} className="py-4 flex gap-3.5">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F3F5F8] shrink-0 border border-[#E2E6ED]">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-[#141B24] leading-snug truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.variantSku)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#526071] hover:text-[#DC2626] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#526071] mt-0.5">
                        {item.size}
                        {item.bottleDeposit > 0 && (
                          <span className="tabular-nums">
                            {' '}
                            · +${item.bottleDeposit.toFixed(2)} glass deposit
                          </span>
                        )}
                      </p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-[#E2E6ED] rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantSku, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantSku, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-[#526071] hover:text-[#141B24] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#141B24] tabular-nums">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals Summary */}
              <div className="pt-3 border-t border-[#E2E6ED] space-y-2 text-xs">
                <div className="flex justify-between text-[#526071]">
                  <span>Dairy Subtotal</span>
                  <span className="tabular-nums text-[#141B24]">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#526071]">
                  <span>Refundable Glass Deposits</span>
                  <span className="tabular-nums text-[#141B24]">
                    ${bottleDepositTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#526071]">
                  <span>Morning Cold-Crate Delivery</span>
                  <span className="tabular-nums text-[#141B24]">
                    {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#141B24] pt-2 border-t border-[#E2E6ED]">
                  <span>Total</span>
                  <span className="tabular-nums">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Doorstep Checkout Form */}
              <form id="milk-checkout-form" onSubmit={handleCheckout} className="space-y-3 pt-2">
                <h3 className="text-sm font-semibold text-[#141B24]">
                  Morning Doorstep Delivery Details
                </h3>

                {formError && (
                  <p className="text-xs text-[#DC2626] bg-[#DC2626]/8 border border-[#DC2626]/20 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#526071] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Clara Bennett"
                      className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#526071] mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(555) 234-8910"
                      className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#526071] mb-1">Delivery Zone</label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg bg-white focus:outline-none focus:border-[#1B5E3F]"
                  >
                    {DELIVERY_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#526071] mb-1">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="412 Birchwood Lane, Porch Box"
                    className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#526071] mb-1">Payment Terms</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Cash on Delivery', 'Monthly Statement'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-[#1B5E3F] bg-[#1B5E3F]/8 text-[#1B5E3F]'
                            : 'border-[#E2E6ED] text-[#526071] hover:text-[#141B24]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#526071] mb-1">
                    Doorstep Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Place inside insulated porch box"
                    className="w-full px-3 py-2 text-sm border border-[#E2E6ED] rounded-lg focus:outline-none focus:border-[#1B5E3F]"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {!confirmedOrder && items.length > 0 && (
          <div className="p-5 border-t border-[#E2E6ED] bg-[#FAFBFD]">
            <button
              type="submit"
              form="milk-checkout-form"
              className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1B5E3F] hover:bg-[#144830] rounded-lg transition-colors cursor-pointer min-h-[44px]"
            >
              Confirm Morning Delivery · ${totalAmount.toFixed(2)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
