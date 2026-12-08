import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { SneakerImage } from '@/components/SneakerImage';
import { PRODUCT_BY_ID } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface CartDrawerProps {
  onNavigate: (page: AppPage) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onNavigate }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartDrawerOpen) return null;

  const freeShipThreshold = 7500;
  const remainingForFreeShip = Math.max(0, freeShipThreshold - cartSubtotal);

  const go = (page: AppPage) => {
    setCartDrawerOpen(false);
    onNavigate(page);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF9F6] h-full flex flex-col shadow-2xl border-l border-[#E5E2DC]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5E2DC] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold font-display text-[#111111]">Shopping Bag</h2>
            <p className="text-xs text-[#5E5E66] mt-0.5 font-mono-tabular">
              {cartCount} {cartCount === 1 ? 'pair' : 'pairs'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-[#111111] hover:text-[#EA580C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#F2F0EC] border-b border-[#E5E2DC] text-xs text-[#111111]">
            {remainingForFreeShip === 0 ? (
              <p className="font-medium">Unlocked complimentary express shipping across India.</p>
            ) : (
              <p>
                Add <span className="font-mono-tabular font-semibold">{formatINR(remainingForFreeShip)}</span> more for complimentary shipping.
              </p>
            )}
          </div>
        )}

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5E2DC]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#5E5E66] mb-4" strokeWidth={1.5} />
              <p className="text-base font-semibold text-[#111111]">Your bag is empty</p>
              <p className="text-sm text-[#5E5E66] mt-1 max-w-xs">
                Explore 120+ silhouettes across Nike, Adidas, New Balance, ASICS, Jordan, and more.
              </p>
              <button
                type="button"
                onClick={() => go({ name: 'catalog' })}
                className="mt-6 px-6 py-3 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] transition-colors cursor-pointer"
              >
                Explore All Sneakers
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = PRODUCT_BY_ID[item.productId];
              if (!product) return null;
              const variant =
                product.variants.find((v) => v.name === item.variantName) ?? product.variants[0];

              return (
                <div key={item.id} className="py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => go({ name: 'product', productSlug: product.slug })}
                    className="w-24 h-20 bg-[#F2F0EC] shrink-0 flex items-center justify-center p-2 cursor-pointer"
                  >
                    <SneakerImage
                      silhouette={variant.silhouette}
                      gradeKey={variant.gradeKey}
                      grade={variant.grade}
                      alt={product.name}
                      className="w-full h-full"
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.1em] text-[#5E5E66]">
                          {product.brandName}
                        </p>
                        <button
                          type="button"
                          onClick={() => go({ name: 'product', productSlug: product.slug })}
                          className="text-sm font-semibold text-[#111111] hover:text-[#EA580C] text-left truncate block cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#5E5E66] hover:text-[#e11d48] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#5E5E66] mt-1">
                      {item.variantName} · {item.size}
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E5E2DC] bg-white">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#111111] hover:bg-[#F2F0EC] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono-tabular font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#111111] hover:bg-[#F2F0EC] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-mono-tabular font-semibold text-[#111111]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E5E2DC] bg-white space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5E5E66]">Subtotal</span>
              <span className="text-base font-mono-tabular font-bold text-[#111111]">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-[#5E5E66]">
              Taxes included. Demo checkout accepts UPI, Card, or Cash on Delivery simulation.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => go({ name: 'cart' })}
                className="py-3.5 border border-[#111111] text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:bg-[#F2F0EC] transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => go({ name: 'checkout' })}
                className="py-3.5 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#EA580C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
