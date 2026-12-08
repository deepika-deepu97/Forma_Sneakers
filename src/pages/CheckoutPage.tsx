import React from 'react';
import { ArrowLeft, CheckCircle2, Info, Lock, Tag } from 'lucide-react';
import { SneakerImage } from '@/components/SneakerImage';
import { PRODUCT_BY_ID } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage, DemoPaymentMethod } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface CheckoutPageProps {
  onNavigate: (page: AppPage) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const {
    user,
    cart,
    cartSubtotal,
    addresses,
    calculateDiscount,
    placeDemoOrder,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];

  const [fullName, setFullName] = React.useState(defaultAddr?.fullName ?? user?.displayName ?? '');
  const [email, setEmail] = React.useState(user?.email ?? '');
  const [phone, setPhone] = React.useState(defaultAddr?.phone ?? user?.phone ?? '');
  const [line1, setLine1] = React.useState(defaultAddr?.line1 ?? '');
  const [line2, setLine2] = React.useState(defaultAddr?.line2 ?? '');
  const [city, setCity] = React.useState(defaultAddr?.city ?? '');
  const [stateName, setStateName] = React.useState(defaultAddr?.state ?? '');
  const [postalCode, setPostalCode] = React.useState(defaultAddr?.postalCode ?? '');
  const [paymentMethod, setPaymentMethod] = React.useState<DemoPaymentMethod>('demo-upi');

  const [promoInput, setPromoInput] = React.useState('');
  const [appliedPromo, setAppliedPromo] = React.useState('');
  const [promoFeedback, setPromoFeedback] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);

  const shippingFee = cartSubtotal >= 7500 || cartSubtotal === 0 ? 0 : 250;
  const discount = calculateDiscount(cartSubtotal, appliedPromo);
  const finalTotal = Math.max(0, cartSubtotal + shippingFee - discount.amount);

  const handleApplyPromo = () => {
    const res = calculateDiscount(cartSubtotal, promoInput);
    if (!res.valid) {
      setAppliedPromo('');
      setPromoFeedback('Invalid code. Try FORMA10 (10% off) or SNEAKER500 (₹500 off).');
    } else {
      setAppliedPromo(res.normalizedCode);
      setPromoFeedback(`Applied ${res.normalizedCode} (−${formatINR(res.amount)})`);
    }
  };

  const applySavedAddress = (addrId: string) => {
    const found = addresses.find((a) => a.id === addrId);
    if (!found) return;
    setFullName(found.fullName);
    setPhone(found.phone);
    setLine1(found.line1);
    setLine2(found.line2 ?? '');
    setCity(found.city);
    setStateName(found.state);
    setPostalCode(found.postalCode);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Please enter a valid email address.';
    if (phone.replace(/\D/g, '').length < 10) next.phone = 'Enter a valid 10-digit phone number.';
    if (line1.trim().length < 4) next.line1 = 'Enter your street address or apartment.';
    if (city.trim().length < 2) next.city = 'Enter your city.';
    if (stateName.trim().length < 2) next.state = 'Enter your state.';
    if (postalCode.trim().length < 5) next.postalCode = 'Enter a valid postal / PIN code.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    try {
      const order = await placeDemoOrder({
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        shippingAddress: {
          label: 'Shipping',
          fullName,
          phone,
          line1,
          line2,
          city,
          state: stateName,
          postalCode,
        },
        promoCode: appliedPromo,
        paymentMethod,
      });
      onNavigate({ name: 'order-confirmation', orderId: order.id });
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 text-center">
        <h1 className="text-3xl font-extrabold font-display text-[#111111]">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[#5E5E66]">Add at least one sneaker pair before proceeding to checkout.</p>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'catalog' })}
          className="mt-6 px-8 py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] cursor-pointer"
        >
          Browse Sneakers
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="pb-6 border-b border-[#E5E2DC] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
            Demo Checkout Flow
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold font-display text-[#111111]">
            Shipping &amp; Order Review
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'cart' })}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#EA580C] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bag
        </button>
      </div>

      {/* Explicit Demo Checkout Notice */}
      <div className="mt-6 p-4 bg-[#F2F0EC] border border-[#E5E2DC] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#111111]">
          <span className="font-semibold">Simulated Demo Checkout:</span> No real payment gateway is connected and no actual charge occurs. Confirmed orders are recorded in your account order history.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
        {/* Left: Customer & Delivery Address */}
        <div className="lg:col-span-7 space-y-8">
          {addresses.length > 0 && (
            <div className="p-5 border border-[#E5E2DC] bg-white space-y-3">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5E5E66] font-semibold">
                Quick-Fill Saved Address
              </p>
              <div className="flex flex-wrap gap-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr.id)}
                    className="px-3.5 py-2 border border-[#E5E2DC] bg-[#FAF9F6] text-xs font-medium hover:border-[#111111] cursor-pointer"
                  >
                    {addr.label} — {addr.line1}, {addr.city}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact Info */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold font-display text-[#111111]">1. Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#e11d48]">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@example.com"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                {errors.email && <p className="mt-1 text-xs text-[#e11d48]">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98201 44510"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                {errors.phone && <p className="mt-1 text-xs text-[#e11d48]">{errors.phone}</p>}
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold font-display text-[#111111]">2. Delivery Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  Address Line 1 *
                </label>
                <input
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Flat 402, Indiranagar 12th Main"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                {errors.line1 && <p className="mt-1 text-xs text-[#e11d48]">{errors.line1}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  Apartment, Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Near 100 Feet Road"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                {errors.city && <p className="mt-1 text-xs text-[#e11d48]">{errors.city}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Karnataka"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                {errors.state && <p className="mt-1 text-xs text-[#e11d48]">{errors.state}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="560038"
                  className="w-full border border-[#E5E2DC] bg-white px-3.5 py-3 text-sm font-mono-tabular focus:outline-none focus:border-[#111111]"
                />
                {errors.postalCode && <p className="mt-1 text-xs text-[#e11d48]">{errors.postalCode}</p>}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold font-display text-[#111111]">3. Payment Method (Demo)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: 'demo-upi', label: 'Demo UPI', desc: 'Simulated instant UPI confirm' },
                  { id: 'demo-card', label: 'Demo Card', desc: 'Simulated Visa / Mastercard' },
                  { id: 'demo-cod', label: 'Cash on Delivery', desc: 'Pay at doorstep (Demo)' },
                ] as const
              ).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-4 border text-left transition-colors cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'border-[#111111] bg-[#111111] text-[#FAF9F6]'
                      : 'border-[#E5E2DC] bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  <p className="text-sm font-semibold">{pm.label}</p>
                  <p className={`text-xs mt-1 ${paymentMethod === pm.id ? 'text-white/75' : 'text-[#5E5E66]'}`}>
                    {pm.desc}
                  </p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[#E5E2DC] bg-white p-6 sm:p-8 space-y-6 sticky top-24">
            <h2 className="text-lg font-bold font-display text-[#111111] pb-4 border-b border-[#E5E2DC]">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1 divide-y divide-[#E5E2DC]/60">
              {cart.map((item) => {
                const product = PRODUCT_BY_ID[item.productId];
                if (!product) return null;
                const variant =
                  product.variants.find((v) => v.name === item.variantName) ?? product.variants[0];
                return (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                    <div className="w-16 h-14 bg-[#F2F0EC] p-1.5 shrink-0 flex items-center justify-center">
                      <SneakerImage
                        silhouette={variant.silhouette}
                        gradeKey={variant.gradeKey}
                        grade={variant.grade}
                        alt={product.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#111111] truncate">
                        {product.brandName} {product.name}
                      </p>
                      <p className="text-[11px] text-[#5E5E66]">
                        {item.variantName} · {item.size} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-xs font-mono-tabular font-semibold text-[#111111]">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Promo Code */}
            <div className="pt-2 border-t border-[#E5E2DC]">
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#5E5E66] font-semibold mb-2">
                Promo Code (Try FORMA10 or SNEAKER500)
              </label>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center border border-[#E5E2DC] px-3 bg-[#FAF9F6]">
                  <Tag className="w-3.5 h-3.5 text-[#5E5E66] mr-2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="FORMA10"
                    className="w-full py-2 text-xs uppercase bg-transparent focus:outline-none font-mono-tabular"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 border border-[#111111] text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#111111] hover:text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p className={`mt-1.5 text-xs flex items-center gap-1 ${discount.valid ? 'text-[#15803d]' : 'text-[#e11d48]'}`}>
                  {discount.valid && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {promoFeedback}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2.5 pt-2 border-t border-[#E5E2DC] text-sm">
              <div className="flex justify-between">
                <span className="text-[#5E5E66]">Subtotal</span>
                <span className="font-mono-tabular">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E5E66]">Shipping</span>
                <span className="font-mono-tabular">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              {discount.valid && (
                <div className="flex justify-between text-[#15803d]">
                  <span>Discount ({discount.normalizedCode})</span>
                  <span className="font-mono-tabular">−{formatINR(discount.amount)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-[#E5E2DC] flex justify-between text-base">
                <span className="font-bold text-[#111111]">Total Payable</span>
                <span className="text-lg font-mono-tabular font-bold text-[#111111]">
                  {formatINR(finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {submitting ? 'Confirming Demo Order...' : `Place Demo Order · ${formatINR(finalTotal)}`}
            </button>
          </div>
        </aside>
      </form>
    </main>
  );
};
