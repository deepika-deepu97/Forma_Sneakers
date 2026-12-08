import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { SneakerImage } from '@/components/SneakerImage';
import { useStore } from '@/context/StoreContext';
import type { SneakerProduct } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface ProductCardProps {
  product: SneakerProduct;
  onSelect: (product: SneakerProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { isWishlisted, toggleWishlist, addToCart, setCartDrawerOpen } = useStore();
  const [variantIdx, setVariantIdx] = React.useState(0);
  const [quickAdded, setQuickAdded] = React.useState(false);

  const activeVariant = product.variants[variantIdx] ?? product.variants[0];
  const saved = isWishlisted(product.id);

  const tagLabel = product.isLimitedEdition
    ? 'Limited Edition'
    : product.isNewArrival
      ? 'New Arrival'
      : product.originalPrice
        ? `${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% Off`
        : null;

  const firstAvailableSize =
    product.sizes.find(
      (s) => !s.soldOut && !activeVariant?.soldOutSizes?.includes(s.label) && (s.stock ?? 5) > 0,
    )?.label ?? product.sizes[0]?.label ?? 'UK 8';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      variantName: activeVariant.name,
      size: firstAvailableSize,
      quantity: 1,
      unitPrice: product.price,
    });
    setQuickAdded(true);
    setTimeout(() => setQuickAdded(false), 1200);
    setCartDrawerOpen(true);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      className="group cursor-pointer flex flex-col bg-[#FAF9F6] transition-transform duration-200 hover:-translate-y-0.5"
    >
      {/* Image Container (~70% visual lead) */}
      <div className="relative aspect-[4/3] w-full bg-[#F2F0EC] overflow-hidden flex items-center justify-center p-5 transition-shadow duration-200 group-hover:shadow-md">
        {tagLabel && (
          <span className="absolute top-3 left-3 z-10 text-[11px] font-medium uppercase tracking-[0.08em] text-[#111111]">
            {tagLabel}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id, activeVariant.name);
          }}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2.5 right-2.5 z-10 w-9 h-9 flex items-center justify-center text-[#111111] hover:text-[#e11d48] transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-[#e11d48] text-[#e11d48]' : ''}`} />
        </button>

        <SneakerImage
          silhouette={activeVariant.silhouette}
          gradeKey={activeVariant.gradeKey}
          grade={activeVariant.grade}
          alt={`${product.brandName} ${product.name} in ${activeVariant.name}`}
          className="w-full h-full max-h-[84%] transition-transform duration-300 group-hover:scale-[1.04]"
        />

        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.name} ${firstAvailableSize} to cart`}
          className="absolute bottom-3 right-3 z-10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity bg-[#111111] text-[#FAF9F6] hover:bg-[#EA580C] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {quickAdded ? 'Added' : firstAvailableSize}
        </button>
      </div>

      {/* Metadata Block */}
      <div className="pt-3.5 flex flex-col flex-1 justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-[#5E5E66] font-medium">
            {product.brandName} · {product.category}
          </p>
          <h3 className="mt-1 text-[16px] font-semibold leading-snug text-[#111111] group-hover:text-[#EA580C] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2 font-mono-tabular">
            <span className="text-[15px] font-semibold text-[#111111]">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <span className="text-xs text-[#5E5E66] line-through">{formatINR(product.originalPrice)}</span>
            )}
          </div>

          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            {product.variants.map((variant, idx) => (
              <button
                key={variant.id}
                type="button"
                aria-label={`Preview ${variant.name} colourway`}
                onClick={() => setVariantIdx(idx)}
                style={{ backgroundColor: variant.swatch }}
                className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                  idx === variantIdx
                    ? 'border-[#111111] scale-115 ring-1 ring-[#111111] ring-offset-1 ring-offset-[#FAF9F6]'
                    : 'border-black/20 hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};
