import React from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { BRANDS, BRAND_BY_SLUG } from '@/data/brands';
import { ALL_CATEGORIES, ALL_COLOURS, ALL_SIZES, PRODUCTS } from '@/data/products';
import type { AppPage, SneakerCategory, SneakerProduct } from '@/types/store';

interface CatalogPageProps {
  initialBrandSlug?: string;
  initialCategory?: SneakerCategory;
  initialCollection?: 'featured' | 'new' | 'trending' | 'bestsellers' | 'limited';
  initialQuery?: string;
  onNavigate: (page: AppPage) => void;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'popular' | 'newest';

export const CatalogPage: React.FC<CatalogPageProps> = ({
  initialBrandSlug,
  initialCategory,
  initialCollection,
  initialQuery,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = React.useState(initialQuery ?? '');
  const [selectedBrand, setSelectedBrand] = React.useState<string>(
    initialBrandSlug ? BRAND_BY_SLUG[initialBrandSlug]?.id ?? 'all' : 'all',
  );
  const [selectedCategory, setSelectedCategory] = React.useState<string>(initialCategory ?? 'all');
  const [selectedSize, setSelectedSize] = React.useState<string>('all');
  const [selectedColour, setSelectedColour] = React.useState<string>('all');
  const [selectedCollection, setSelectedCollection] = React.useState<string>(initialCollection ?? 'all');
  const [maxPrice, setMaxPrice] = React.useState<number>(25000);
  const [sortBy, setSortBy] = React.useState<SortKey>('featured');
  const [visibleCount, setVisibleCount] = React.useState<number>(24);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  // Sync incoming navigation filters
  React.useEffect(() => {
    setSelectedBrand(initialBrandSlug ? BRAND_BY_SLUG[initialBrandSlug]?.id ?? 'all' : 'all');
    setSelectedCategory(initialCategory ?? 'all');
    setSelectedCollection(initialCollection ?? 'all');
    setSearchQuery(initialQuery ?? '');
    setVisibleCount(24);
  }, [initialBrandSlug, initialCategory, initialCollection, initialQuery]);

  const filteredProducts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = PRODUCTS.filter((p) => {
      if (selectedBrand !== 'all' && p.brandId !== selectedBrand) return false;
      if (
        selectedCategory !== 'all' &&
        p.category !== selectedCategory &&
        !p.styles.includes(selectedCategory as SneakerCategory)
      ) {
        return false;
      }
      if (selectedCollection === 'featured' && !p.isFeatured) return false;
      if (selectedCollection === 'new' && !p.isNewArrival) return false;
      if (selectedCollection === 'trending' && !p.isTrending) return false;
      if (selectedCollection === 'bestsellers' && !p.isBestSeller) return false;
      if (selectedCollection === 'limited' && !p.isLimitedEdition) return false;

      if (p.price > maxPrice) return false;

      if (selectedSize !== 'all') {
        const hasSize = p.sizes.some((s) => s.label === selectedSize && !s.soldOut);
        if (!hasSize) return false;
      }

      if (selectedColour !== 'all') {
        const hasColour = p.variants.some((v) => v.name.toLowerCase() === selectedColour.toLowerCase());
        if (!hasColour) return false;
      }

      if (q) {
        const hay = `${p.brandName} ${p.name} ${p.category} ${p.styles.join(' ')} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...matches];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
        sorted.sort((a, b) => b.reviews - a.reviews || b.rating - a.rating);
        break;
      case 'newest':
        sorted.sort((a, b) => b.releaseOrder - a.releaseOrder);
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || b.reviews - a.reviews);
        break;
    }

    return sorted;
  }, [searchQuery, selectedBrand, selectedCategory, selectedCollection, maxPrice, selectedSize, selectedColour, sortBy]);

  const activeBrand = selectedBrand !== 'all' ? BRANDS.find((b) => b.id === selectedBrand) : null;

  const headingTitle = activeBrand
    ? `${activeBrand.name} Sneakers`
    : selectedCategory !== 'all'
      ? `${selectedCategory} Sneakers`
      : selectedCollection === 'new'
        ? 'New Arrivals'
        : selectedCollection === 'trending'
          ? 'Trending Sneakers'
          : selectedCollection === 'bestsellers'
            ? 'Best Sellers'
            : selectedCollection === 'limited'
              ? 'Limited-Edition Drops'
              : 'All Sneakers';

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedBrand('all');
    setSelectedCategory('all');
    setSelectedSize('all');
    setSelectedColour('all');
    setSelectedCollection('all');
    setMaxPrice(25000);
    setSortBy('featured');
    setVisibleCount(24);
  };

  const handleSelectProduct = (product: SneakerProduct) => {
    onNavigate({ name: 'product', productSlug: product.slug });
  };

  const filtersPanel = (
    <div className="space-y-7">
      {/* Brand Filter */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold mb-3">
          Brand ({BRANDS.length})
        </p>
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => setSelectedBrand('all')}
            className={`w-full text-left px-2.5 py-1.5 text-sm transition-colors cursor-pointer ${
              selectedBrand === 'all' ? 'bg-[#111111] text-[#FAF9F6] font-semibold' : 'text-[#111111] hover:bg-[#F2F0EC]'
            }`}
          >
            All 12 Brands
          </button>
          {BRANDS.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => setSelectedBrand(brand.id)}
              className={`w-full text-left px-2.5 py-1.5 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                selectedBrand === brand.id
                  ? 'bg-[#111111] text-[#FAF9F6] font-semibold'
                  : 'text-[#111111] hover:bg-[#F2F0EC]'
              }`}
            >
              <span>{brand.name}</span>
              <span className="text-[11px] opacity-60 font-mono-tabular">10</span>
            </button>
          ))}
        </div>
      </div>

      {/* Category / Style */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold mb-3">
          Category &amp; Style
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
            }`}
          >
            All
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                  : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold mb-3">
          Size (UK)
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize('all')}
            className={`py-2 text-xs font-medium border cursor-pointer ${
              selectedSize === 'all'
                ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
            }`}
          >
            Any
          </button>
          {ALL_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`py-2 text-xs font-mono-tabular font-medium border cursor-pointer ${
                selectedSize === sz
                  ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                  : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Price Ceiling */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold">
            Max Price
          </p>
          <span className="text-xs font-mono-tabular font-semibold text-[#111111]">
            Up to ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={5000}
          max={25000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum sneaker price in rupees"
          className="w-full accent-[#111111] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono-tabular text-[#5E5E66] mt-1">
          <span>₹5,000</span>
          <span>₹25,000</span>
        </div>
      </div>

      {/* Colourway */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold mb-3">
          Colourway
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedColour('all')}
            className={`px-2.5 py-1 text-xs border cursor-pointer ${
              selectedColour === 'all'
                ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                : 'border-[#E5E2DC] text-[#111111]'
            }`}
          >
            All
          </button>
          {ALL_COLOURS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setSelectedColour(col)}
              className={`px-2.5 py-1 text-xs border cursor-pointer ${
                selectedColour === col
                  ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                  : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full py-2.5 border border-[#E5E2DC] text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:border-[#111111] flex items-center justify-center gap-2 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
      </button>
    </div>
  );

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      {/* Header & Search */}
      <div className="pb-8 border-b border-[#E5E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
            {activeBrand ? `${activeBrand.origin} · Founded ${activeBrand.founded}` : 'FORMA Catalogue'}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold font-display text-[#111111]">
            {headingTitle}
          </h1>
          {activeBrand && (
            <p className="mt-2 text-sm text-[#5E5E66] max-w-2xl">{activeBrand.description}</p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex items-center border border-[#E5E2DC] bg-white px-3.5 min-w-[260px]">
            <Search className="w-4 h-4 text-[#5E5E66] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search models, brands, styles..."
              aria-label="Filter catalog by search query"
              className="w-full py-2.5 px-2.5 text-sm bg-transparent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-[#5E5E66] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort products"
            className="border border-[#E5E2DC] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((o) => !o)}
            className="lg:hidden px-4 py-2.5 border border-[#111111] text-xs font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="py-4 flex items-center justify-between text-xs text-[#5E5E66] font-mono-tabular">
        <span>
          Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length} sneakers
        </span>
        {(selectedBrand !== 'all' ||
          selectedCategory !== 'all' ||
          selectedSize !== 'all' ||
          selectedColour !== 'all' ||
          selectedCollection !== 'all' ||
          searchQuery ||
          maxPrice < 25000) && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-[#EA580C] font-sans font-semibold hover:underline cursor-pointer"
          >
            Clear all active filters
          </button>
        )}
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="lg:hidden mb-8 p-5 border border-[#E5E2DC] bg-white">
          {filtersPanel}
        </div>
      )}

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-2">
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#E5E2DC]">
          {filtersPanel}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="border border-[#E5E2DC] bg-[#F2F0EC] py-20 px-6 text-center">
              <p className="text-xl font-bold font-display text-[#111111]">No matching sneakers found</p>
              <p className="text-sm text-[#5E5E66] mt-2 max-w-md mx-auto">
                No pairs matched your current brand, size, price, or search filters. Try clearing one or more filters to browse all 120 silhouettes.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 px-6 py-3 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
                {filteredProducts.slice(0, visibleCount).map((product) => (
                  <ProductCard key={product.id} product={product} onSelect={handleSelectProduct} />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="mt-14 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 24)}
                    className="px-8 py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors cursor-pointer"
                  >
                    Load More Sneakers ({filteredProducts.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
};
