import React from 'react';
import { ArrowLeft, Check, Heart, Ruler, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ProductHeroSection } from '@/components/ProductHeroSection';
import { PRODUCTS, PRODUCT_BY_SLUG } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage, SneakerProduct } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface ProductDetailPageProps {
  productSlug: string;
  onNavigate: (page: AppPage) => void;
}

const SIZE_GUIDE_ROWS = [
  { uk: 'UK 6', us: 'US 7', eu: 'EU 40', cm: '25.0 cm' },
  { uk: 'UK 7', us: 'US 8', eu: 'EU 41', cm: '26.0 cm' },
  { uk: 'UK 8', us: 'US 9', eu: 'EU 42.5', cm: '27.0 cm' },
  { uk: 'UK 9', us: 'US 10', eu: 'EU 44', cm: '28.0 cm' },
  { uk: 'UK 10', us: 'US 11', eu: 'EU 45', cm: '29.0 cm' },
];

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productSlug, onNavigate }) => {
  const product = PRODUCT_BY_SLUG[productSlug] ?? PRODUCTS[0];
  const {
    recordRecentlyViewed,
    recentlyViewedIds,
    addToCart,
    isWishlisted,
    toggleWishlist,
    setCartDrawerOpen,
  } = useStore();

  const [selectedVariantIdx, setSelectedVariantIdx] = React.useState(0);
  const [selectedSize, setSelectedSize] = React.useState(
    product.sizes.find((s) => !s.soldOut)?.label ?? product.sizes[0]?.label ?? 'UK 8',
  );
  const [quantity, setQuantity] = React.useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = React.useState(false);

  React.useEffect(() => {
    recordRecentlyViewed(product.id);
    setSelectedVariantIdx(0);
    setSelectedSize(product.sizes.find((s) => !s.soldOut)?.label ?? product.sizes[0]?.label ?? 'UK 8');
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id, product.sizes, recordRecentlyViewed]);

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const activeSizeObj = product.sizes.find((s) => s.label === selectedSize) ?? product.sizes[0];
  const unitPrice = activeSizeObj?.price ?? product.price;
  const maxStock = Math.min(10, activeSizeObj?.stock ?? 6);
  const saved = isWishlisted(product.id);

  const relatedProducts = React.useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.id !== product.id && (p.brandId === product.brandId || p.category === product.category),
      ).slice(0, 4),
    [product],
  );

  const recentlyViewedProducts = React.useMemo(
    () =>
      recentlyViewedIds
        .filter((id) => id !== product.id)
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is SneakerProduct => Boolean(p))
        .slice(0, 4),
    [recentlyViewedIds, product.id],
  );

  const handleMultiQtyAdd = () => {
    addToCart({
      productId: product.id,
      variantName: activeVariant.name,
      size: selectedSize,
      quantity,
      unitPrice,
    });
    setCartDrawerOpen(true);
  };

  return (
    <main className="w-full">
      {/* Breadcrumb Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC]">
        <div className="flex items-center gap-2 text-xs text-[#5E5E66]">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog' })}
            className="flex items-center gap-1.5 text-[#111111] hover:text-[#EA580C] font-medium cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Catalogue
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog', brandSlug: product.brandId })}
            className="hover:text-[#111111] cursor-pointer"
          >
            {product.brandName}
          </button>
          <span>/</span>
          <span className="text-[#111111] font-medium truncate">{product.name}</span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-tabular text-[#5E5E66]">
          <span>SKU: {product.sku}</span>
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="font-sans font-semibold text-[#111111] hover:text-[#EA580C] flex items-center gap-1.5 cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5" /> Size Guide
          </button>
        </div>
      </div>

      {/* Original 21st.dev Interactive SneakerProductHero */}
      <ProductHeroSection product={product} height="84svh" />

      {/* Product Specifications & Multi-Quantity Order Box */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 border-b border-[#E5E2DC]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Technical Specifications & Craftsmanship */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
                Construction &amp; Material Breakdown
              </p>
              <h2 className="mt-2 text-2xl font-bold font-display text-[#111111]">
                {product.brandName} {product.name}
              </h2>
              <p className="mt-3 text-base text-[#5E5E66] leading-relaxed">{product.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                { label: 'Upper Construction', val: product.specs.upper },
                { label: 'Midsole Platform', val: product.specs.midsole },
                { label: 'Outsole Traction', val: product.specs.outsole },
                { label: 'Approx. Weight', val: product.specs.weight },
                { label: 'Sizing & Fit Profile', val: product.specs.fit },
                { label: 'Styles & Discipline', val: product.styles.join(' · ') },
              ].map((spec) => (
                <div key={spec.label} className="p-4 bg-[#F2F0EC] border border-[#E5E2DC]">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E5E66] font-semibold">
                    {spec.label}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#111111]">{spec.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3 p-4 border border-[#E5E2DC]">
                <Truck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#111111]">Dispatch &amp; Delivery</p>
                  <p className="text-xs text-[#5E5E66] mt-1 leading-relaxed">
                    Free pan-India express delivery on orders above ₹7,500. Standard delivery within 2–4 business days.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-[#E5E2DC]">
                <ShieldCheck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#111111]">30-Day Easy Exchange</p>
                  <p className="text-xs text-[#5E5E66] mt-1 leading-relaxed">
                    Unworn pairs in original box qualify for complimentary size exchange or store credit within 30 days.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contiguous Quick Order Module */}
          <div className="lg:col-span-5">
            <div className="border border-[#E5E2DC] bg-white p-6 sm:p-8 space-y-6 sticky top-24">
              <div className="flex items-start justify-between gap-4 border-b border-[#E5E2DC] pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#5E5E66] font-semibold">
                    {product.brandName} · {product.category}
                  </p>
                  <h3 className="mt-1 text-xl font-bold font-display text-[#111111]">{product.name}</h3>
                </div>
                <div className="text-right font-mono-tabular">
                  <p className="text-xl font-bold text-[#111111]">{formatINR(unitPrice)}</p>
                  {product.originalPrice && (
                    <p className="text-xs text-[#5E5E66] line-through">{formatINR(product.originalPrice)}</p>
                  )}
                </div>
              </div>

              {/* Colourway Selection */}
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E5E66] font-semibold mb-2.5">
                  Colourway: <span className="text-[#111111]">{activeVariant.name}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, i) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(i)}
                      className={`px-3 py-2 border text-xs font-medium flex items-center gap-2 cursor-pointer ${
                        i === selectedVariantIdx
                          ? 'border-[#111111] bg-[#111111] text-[#FAF9F6]'
                          : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/40"
                        style={{ backgroundColor: v.swatch }}
                      />
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-xs uppercase tracking-[0.12em] text-[#5E5E66] font-semibold">
                    Select Size
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:text-[#EA580C] cursor-pointer"
                  >
                    Size Chart
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {product.sizes.map((s) => {
                    const disabled = s.soldOut || activeVariant.soldOutSizes?.includes(s.label);
                    return (
                      <button
                        key={s.label}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedSize(s.label)}
                        className={`py-2.5 text-xs font-mono-tabular font-semibold border transition-colors ${
                          disabled
                            ? 'border-[#E5E2DC] text-[#5E5E66]/40 line-through cursor-not-allowed'
                            : selectedSize === s.label
                              ? 'bg-[#111111] text-[#FAF9F6] border-[#111111] cursor-pointer'
                              : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111] cursor-pointer'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.12em] text-[#5E5E66] font-semibold">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#E5E2DC]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 text-sm font-semibold hover:bg-[#F2F0EC] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-mono-tabular font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    className="w-10 h-10 text-sm font-semibold hover:bg-[#F2F0EC] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Buy & Wishlist */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleMultiQtyAdd}
                  className="flex-1 py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Bag · {formatINR(unitPrice * quantity)}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id, activeVariant.name)}
                  aria-label="Toggle wishlist"
                  className={`w-14 border flex items-center justify-center transition-colors cursor-pointer ${
                    saved
                      ? 'border-[#e11d48] text-[#e11d48] bg-[#e11d48]/5'
                      : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${saved ? 'fill-[#e11d48]' : ''}`} />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#5E5E66]">
                <Check className="w-4 h-4 text-[#15803d]" />
                <span>In stock · Ready for dispatch from FORMA warehouse</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Sneakers */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">More Like This</p>
            <h2 className="mt-1 text-2xl font-bold font-display text-[#111111]">Related Sneakers</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog', brandSlug: product.brandId })}
            className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#EA580C] cursor-pointer"
          >
            View All {product.brandName}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onSelect={(p) => onNavigate({ name: 'product', productSlug: p.slug })}
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-14">
          <div className="border-t border-[#E5E2DC] pt-12">
            <h2 className="text-xl font-bold font-display text-[#111111] mb-6">Recently Viewed</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onSelect={(p) => onNavigate({ name: 'product', productSlug: p.slug })}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Sneaker Size Guide">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setSizeGuideOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-[#FAF9F6] border border-[#E5E2DC] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DC]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold">Sizing Standard</p>
                <h3 className="text-xl font-bold font-display text-[#111111] mt-1">Footwear Size Conversion</h3>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-9 h-9 flex items-center justify-center text-[#111111] hover:text-[#EA580C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-sm text-left font-mono-tabular">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[11px] uppercase text-[#5E5E66]">
                    <th className="py-2.5">India / UK</th>
                    <th className="py-2.5">US Men</th>
                    <th className="py-2.5">EU</th>
                    <th className="py-2.5">Foot Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC]/60">
                  {SIZE_GUIDE_ROWS.map((r) => (
                    <tr key={r.uk}>
                      <td className="py-3 font-semibold text-[#111111]">{r.uk}</td>
                      <td className="py-3 text-[#5E5E66]">{r.us}</td>
                      <td className="py-3 text-[#5E5E66]">{r.eu}</td>
                      <td className="py-3 text-[#111111]">{r.cm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[#5E5E66] leading-relaxed">
              Measure foot length from heel to longest toe against a wall at the end of the day. If between sizes, choose the larger half/full UK size for running silhouettes.
            </p>
          </div>
        </div>
      )}
    </main>
  );
};
