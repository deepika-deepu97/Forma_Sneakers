import React from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SneakerImage } from '@/components/SneakerImage';
import { PRODUCT_BY_ID } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface CartPageProps {
  onNavigate: (page: AppPage) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const { cart, cartCount, cartSubtotal, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const shippingFee = cartSubtotal >= 7500 || cartSubtotal === 0 ? 0 : 250;
  const estimatedTotal = cartSubtotal + shippingFee;

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="pb-6 border-b border-[#E5E2DC] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">Shopping Bag</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold font-display text-[#111111]">
            Your Bag ({cartCount})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'catalog' })}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#EA580C] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="my-12 py-20 px-6 bg-[#F2F0EC] border border-[#E5E2DC] text-center">
          <ShoppingBag className="w-12 h-12 mx-auto text-[#5E5E66]" strokeWidth={1.5} />
          <h2 className="mt-4 text-2xl font-bold font-display text-[#111111]">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[#5E5E66] max-w-md mx-auto">
            Browse 120 curated sneakers across 12 iconic footwear brands to add pairs to your bag.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog' })}
            className="mt-6 px-8 py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors cursor-pointer"
          >
            Browse All Sneakers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
          <div className="lg:col-span-8 divide-y divide-[#E5E2DC]">
            {cart.map((item) => {
              const product = PRODUCT_BY_ID[item.productId];
              if (!product) return null;
              const variant =
                product.variants.find((v) => v.name === item.variantName) ?? product.variants[0];

              return (
                <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'product', productSlug: product.slug })}
                    className="w-full sm:w-40 h-32 bg-[#F2F0EC] shrink-0 flex items-center justify-center p-4 cursor-pointer"
                  >
                    <SneakerImage
                      silhouette={variant.silhouette}
                      gradeKey={variant.gradeKey}
                      grade={variant.grade}
                      alt={product.name}
                      className="w-full h-full"
                    />
                  </button>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.12em] text-[#5E5E66] font-semibold">
                          {product.brandName} · {product.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'product', productSlug: product.slug })}
                          className="mt-1 text-lg font-bold font-display text-[#111111] hover:text-[#EA580C] text-left cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <p className="mt-1 text-sm text-[#5E5E66]">
                          Colour: <span className="text-[#111111]">{item.variantName}</span> · Size:{' '}
                          <span className="text-[#111111] font-mono-tabular">{item.size}</span>
                        </p>
                      </div>

                      <p className="text-base font-mono-tabular font-bold text-[#111111]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="inline-flex items-center border border-[#E5E2DC] bg-white">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="w-9 h-9 flex items-center justify-center hover:bg-[#F2F0EC] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-mono-tabular font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="w-9 h-9 flex items-center justify-center hover:bg-[#F2F0EC] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-xs text-[#5E5E66] font-mono-tabular">
                          {formatINR(item.unitPrice)} / pair
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs font-medium text-[#5E5E66] hover:text-[#e11d48] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5E5E66] hover:text-[#111111] cursor-pointer"
              >
                Clear Entire Bag
              </button>
            </div>
          </div>

          {/* Summary Panel */}
          <aside className="lg:col-span-4">
            <div className="border border-[#E5E2DC] bg-white p-6 sm:p-8 space-y-5 sticky top-24">
              <h2 className="text-lg font-bold font-display text-[#111111] pb-4 border-b border-[#E5E2DC]">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5E5E66]">Subtotal ({cartCount} pairs)</span>
                  <span className="font-mono-tabular font-semibold">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E5E66]">Delivery</span>
                  <span className="font-mono-tabular font-semibold">
                    {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#E5E2DC] flex justify-between text-base">
                  <span className="font-bold text-[#111111]">Estimated Total</span>
                  <span className="font-mono-tabular font-bold text-[#111111]">
                    {formatINR(estimatedTotal)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#5E5E66] leading-relaxed">
                Apply promo code <span className="font-mono-tabular font-semibold text-[#111111]">FORMA10</span> or{' '}
                <span className="font-mono-tabular font-semibold text-[#111111]">SNEAKER500</span> at checkout.
              </p>

              <button
                type="button"
                onClick={() => onNavigate({ name: 'checkout' })}
                className="w-full py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};
