import React from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { SneakerImage } from '@/components/SneakerImage';
import { PRODUCT_BY_ID } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface WishlistPageProps {
  onNavigate: (page: AppPage) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onNavigate }) => {
  const { wishlist, toggleWishlist, addToCart, setCartDrawerOpen } = useStore();
  const [selectedSizes, setSelectedSizes] = React.useState<Record<string, string>>({});

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="pb-6 border-b border-[#E5E2DC] flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">Saved Rotation</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold font-display text-[#111111]">
            Wishlist ({wishlist.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'catalog' })}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#EA580C] cursor-pointer"
        >
          Explore Catalogue
        </button>
      </div>

      {wishlist.length === 0 ? (
        <div className="my-12 py-20 px-6 bg-[#F2F0EC] border border-[#E5E2DC] text-center">
          <Heart className="w-12 h-12 mx-auto text-[#5E5E66]" strokeWidth={1.5} />
          <h2 className="mt-4 text-2xl font-bold font-display text-[#111111]">No saved sneakers yet</h2>
          <p className="mt-2 text-sm text-[#5E5E66] max-w-md mx-auto">
            Tap the heart icon on any sneaker card or product detail view to save pairs to your personal wishlist.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog' })}
            className="mt-6 px-8 py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors cursor-pointer"
          >
            Discover Sneakers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
          {wishlist.map((entry) => {
            const product = PRODUCT_BY_ID[entry.productId];
            if (!product) return null;
            const variant =
              product.variants.find((v) => v.name === entry.variantName) ?? product.variants[0];
            const availableSizes = product.sizes.filter((s) => !s.soldOut);
            const activeSize = selectedSizes[product.id] ?? availableSizes[0]?.label ?? 'UK 8';

            return (
              <div key={entry.productId} className="border border-[#E5E2DC] bg-white flex flex-col">
                <div
                  onClick={() => onNavigate({ name: 'product', productSlug: product.slug })}
                  className="relative aspect-[4/3] bg-[#F2F0EC] p-5 flex items-center justify-center cursor-pointer"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id, variant.name, false);
                    }}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-[#5E5E66] hover:text-[#e11d48] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <SneakerImage
                    silhouette={variant.silhouette}
                    gradeKey={variant.gradeKey}
                    grade={variant.grade}
                    alt={product.name}
                    className="w-full h-full"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#5E5E66]">
                      {product.brandName} · {product.category}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'product', productSlug: product.slug })}
                      className="mt-1 text-base font-bold font-display text-[#111111] hover:text-[#EA580C] text-left cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="mt-1 text-sm font-mono-tabular font-semibold text-[#111111]">
                      {formatINR(product.price)}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <select
                      value={activeSize}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({ ...prev, [product.id]: e.target.value }))
                      }
                      aria-label={`Choose size for ${product.name}`}
                      className="w-full border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs font-mono-tabular focus:outline-none cursor-pointer"
                    >
                      {availableSizes.map((s) => (
                        <option key={s.label} value={s.label}>
                          {s.label} · {formatINR(s.price ?? product.price)}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        const sz = product.sizes.find((s) => s.label === activeSize);
                        addToCart({
                          productId: product.id,
                          variantName: variant.name,
                          size: activeSize,
                          quantity: 1,
                          unitPrice: sz?.price ?? product.price,
                        });
                        toggleWishlist(product.id, variant.name, false);
                        setCartDrawerOpen(true);
                      }}
                      className="w-full py-3 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};
