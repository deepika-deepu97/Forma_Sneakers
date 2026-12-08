import React from 'react';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import { SneakerImage } from '@/components/SneakerImage';
import { PRODUCT_BY_ID } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface OrderConfirmationPageProps {
  orderId: string;
  onNavigate: (page: AppPage) => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ orderId, onNavigate }) => {
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  if (!order) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold font-display text-[#111111]">Order not found</h1>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'home' })}
          className="mt-6 px-6 py-3 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
        >
          Return Home
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="border border-[#E5E2DC] bg-white p-6 sm:p-10 space-y-8">
        <div className="flex items-start gap-4 border-b border-[#E5E2DC] pb-6">
          <CheckCircle2 className="w-9 h-9 text-[#15803d] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
              Demo Order Confirmed
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold font-display text-[#111111]">
              Order #{order.orderNumber} Confirmed — Preparing Shipment
            </h1>
            <p className="mt-2 text-sm text-[#5E5E66]">
              Thank you, {order.customerName}. A demo confirmation receipt has been saved to your FORMA order history ({order.customerEmail}).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="p-4 bg-[#F2F0EC]">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E5E66] font-semibold mb-1.5">
              Delivery Destination
            </p>
            <p className="font-semibold text-[#111111]">{order.shippingAddress.fullName}</p>
            <p className="text-[#5E5E66] mt-0.5">{order.shippingAddress.line1}</p>
            {order.shippingAddress.line2 && <p className="text-[#5E5E66]">{order.shippingAddress.line2}</p>}
            <p className="text-[#5E5E66]">
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
            <p className="text-[#5E5E66] font-mono-tabular mt-1">{order.shippingAddress.phone}</p>
          </div>

          <div className="p-4 bg-[#F2F0EC]">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E5E66] font-semibold mb-1.5">
              Payment &amp; Status
            </p>
            <p className="font-semibold text-[#111111] uppercase">
              {order.paymentMethod.replace('demo-', 'Demo ')}
            </p>
            <p className="text-[#5E5E66] mt-1 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#15803d]" /> Status: Confirmed (Simulated)
            </p>
            <p className="text-xs text-[#5E5E66] mt-2 font-mono-tabular">
              Placed: {new Date(order.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
          {order.items.map((item, idx) => {
            const product = PRODUCT_BY_ID[item.productId];
            const variant = product?.variants.find((v) => v.name === item.variantName) ?? product?.variants[0];
            return (
              <div key={`${item.productId}-${idx}`} className="py-4 flex items-center gap-4">
                {variant && (
                  <div className="w-16 h-14 bg-[#F2F0EC] p-1.5 shrink-0 flex items-center justify-center">
                    <SneakerImage
                      silhouette={variant.silhouette}
                      gradeKey={variant.gradeKey}
                      grade={variant.grade}
                      alt={item.productName}
                      className="w-full h-full"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#111111]">
                    {item.brandName} {item.productName}
                  </p>
                  <p className="text-xs text-[#5E5E66]">
                    {item.variantName} · {item.size} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-mono-tabular font-semibold text-[#111111]">
                  {formatINR(item.unitPrice * item.quantity)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-[#5E5E66]">
            <span>Subtotal</span>
            <span className="font-mono-tabular">{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#5E5E66]">
            <span>Shipping</span>
            <span className="font-mono-tabular">
              {order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}
            </span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-[#15803d]">
              <span>Promo ({order.promoCode})</span>
              <span className="font-mono-tabular">−{formatINR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between pt-3 border-t border-[#E5E2DC] text-base font-bold text-[#111111]">
            <span>Total Paid (Demo)</span>
            <span className="font-mono-tabular">{formatINR(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'account', tab: 'orders' })}
            className="px-6 py-3.5 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] transition-colors cursor-pointer"
          >
            View Order History
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog' })}
            className="px-6 py-3.5 border border-[#111111] text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:bg-[#F2F0EC] flex items-center gap-2 cursor-pointer"
          >
            Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </main>
  );
};
