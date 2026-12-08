import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ProductHeroSection } from '@/components/ProductHeroSection';
import { SneakerImage } from '@/components/SneakerImage';
import { BRANDS } from '@/data/brands';
import { ALL_CATEGORIES, PRODUCTS, PRODUCT_BY_ID } from '@/data/products';
import { HERO_CAMPAIGN_IMAGE } from '@/data/sneakerImages';
import type { AppPage, SneakerProduct } from '@/types/store';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
}

type CollectionTab = 'featured' | 'new' | 'trending' | 'bestsellers';

const SPOTLIGHT_IDS = [
  'nike-air-zoom-alphafly-3',
  'new-balance-1906r-cordura-mesh',
  'jordan-air-jordan-1-retro-high-og',
  'vans-old-skool-suede-gum',
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [activeCollection, setActiveCollection] = React.useState<CollectionTab>('featured');
  const [spotlightIndex, setSpotlightIndex] = React.useState(0);

  const spotlightProducts = React.useMemo(
    () => SPOTLIGHT_IDS.map((id) => PRODUCT_BY_ID[id]).filter(Boolean),
    [],
  );

  const activeSpotlight = spotlightProducts[spotlightIndex] ?? PRODUCTS[0];

  const collectionItems = React.useMemo(() => {
    switch (activeCollection) {
      case 'new':
        return PRODUCTS.filter((p) => p.isNewArrival).slice(0, 8);
      case 'trending':
        return PRODUCTS.filter((p) => p.isTrending).slice(0, 8);
      case 'bestsellers':
        return PRODUCTS.filter((p) => p.isBestSeller).slice(0, 8);
      case 'featured':
      default:
        return PRODUCTS.filter((p) => p.isFeatured).slice(0, 8);
    }
  }, [activeCollection]);

  const selectProduct = (product: SneakerProduct) => {
    onNavigate({ name: 'product', productSlug: product.slug });
  };

  return (
    <main className="w-full">
      {/* 1. Storefront Campaign Hero */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5E5E66] font-semibold">
              Multi-Brand Sneaker Archive · 12 Labels · 120 Silhouettes
            </p>
            <h1 className="text-[clamp(2.35rem,4.2vw,3.85rem)] font-extrabold leading-[1.03] tracking-[-0.02em] font-display text-[#111111]">
              Curated Footwear Across Every Era &amp; Discipline.
            </h1>
            <p className="text-base text-[#5E5E66] leading-relaxed max-w-lg">
              Explore carbon-plated marathon racers, archival court leathers, suede skate staples, and technical trail silhouettes from Nike, Adidas, New Balance, ASICS, Jordan, and seven more global houses.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'catalog' })}
                className="px-7 py-4 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#EA580C] transition-colors flex items-center gap-2.5 cursor-pointer"
              >
                Shop All 120 Sneakers <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'catalog', collection: 'limited' })}
                className="px-6 py-4 border border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#F2F0EC] transition-colors cursor-pointer"
              >
                Limited Editions
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/9] w-full bg-[#F2F0EC] overflow-hidden border border-[#E5E2DC]">
              <img
                src={HERO_CAMPAIGN_IMAGE}
                alt="Curated athletic and streetwear sneakers displayed on travertine and brushed aluminum plinths"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-black/65 via-black/20 to-transparent flex items-end justify-between text-[#FAF9F6]">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-white/80">Season Rotation</p>
                  <p className="text-sm sm:text-base font-semibold mt-0.5">
                    Nike · New Balance · Jordan · ASICS
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'catalog', collection: 'new' })}
                  className="text-xs uppercase tracking-[0.12em] font-semibold flex items-center gap-1 hover:text-[#FB923C] transition-colors cursor-pointer"
                >
                  New Drops <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Original 21st.dev Interactive Sneaker Showcase */}
      <section className="w-full border-y border-[#E5E2DC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC]">
          <div className="flex items-center gap-3">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
              Interactive Studio Spotlight
            </span>
            <span className="text-[#E5E2DC]">|</span>
            <button
              type="button"
              onClick={() => selectProduct(activeSpotlight)}
              className="text-xs font-semibold text-[#111111] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer"
            >
              Open Full Spec Page
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {spotlightProducts.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSpotlightIndex(idx)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  idx === spotlightIndex
                    ? 'bg-[#111111] text-[#FAF9F6]'
                    : 'bg-[#F2F0EC] text-[#111111] hover:bg-[#E5E2DC]'
                }`}
              >
                {sp.brandName} · {sp.name.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>
        </div>

        <ProductHeroSection product={activeSpotlight} height="86svh" />
      </section>

      {/* 3. Curated Collections: Featured / New Arrivals / Trending / Best Sellers */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
              Curated Rotation
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold font-display text-[#111111]">
              {activeCollection === 'featured' && 'Featured Releases'}
              {activeCollection === 'new' && 'New Arrivals'}
              {activeCollection === 'trending' && 'Trending Now'}
              {activeCollection === 'bestsellers' && 'All-Time Best Sellers'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E2DC] pb-2">
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'trending', label: 'Trending' },
                { id: 'bestsellers', label: 'Best Sellers' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCollection(tab.id)}
                className={`px-4 py-2 text-xs uppercase tracking-[0.1em] font-semibold transition-colors cursor-pointer ${
                  activeCollection === tab.id
                    ? 'bg-[#111111] text-[#FAF9F6]'
                    : 'text-[#5E5E66] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {collectionItems.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={selectProduct} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalog', collection: activeCollection })}
            className="px-8 py-3.5 border border-[#111111] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6] transition-colors flex items-center gap-2 cursor-pointer"
          >
            View All in Collection <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. Popular Brands & Categories Directory */}
      <section className="bg-[#F2F0EC] border-y border-[#E5E2DC] py-16 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
          {/* 12 Brands Grid */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
                  12 Authentic Footwear Labels
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold font-display text-[#111111]">
                  Browse by Brand
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'catalog' })}
                className="text-xs uppercase tracking-[0.12em] font-semibold text-[#111111] hover:text-[#EA580C] flex items-center gap-1 cursor-pointer"
              >
                Full 120-Pair Catalogue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {BRANDS.map((brand) => {
                const count = PRODUCTS.filter((p) => p.brandId === brand.id).length;
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() => onNavigate({ name: 'catalog', brandSlug: brand.slug })}
                    className="group bg-[#FAF9F6] border border-[#E5E2DC] p-5 text-left hover:border-[#111111] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold font-display text-[#111111] group-hover:text-[#EA580C] transition-colors">
                          {brand.name}
                        </h3>
                        <p className="text-[11px] text-[#5E5E66] mt-0.5">
                          Est. {brand.founded} · {count} models
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#5E5E66] group-hover:text-[#111111] shrink-0" />
                    </div>

                    <div className="h-24 w-full flex items-center justify-center">
                      <SneakerImage
                        silhouette={brand.heroSilhouette}
                        gradeKey={`brand-${brand.id}`}
                        alt={`${brand.name} signature silhouette`}
                        className="h-full w-auto max-w-full transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <p className="text-xs text-[#5E5E66] line-clamp-1">{brand.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Styles & Categories */}
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold mb-4">
              Explore by Style &amp; Discipline
            </p>
            <div className="flex flex-wrap gap-2.5">
              {ALL_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => onNavigate({ name: 'catalog', category })}
                  className="px-4 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-xs font-semibold uppercase tracking-[0.08em] text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F6] hover:border-[#111111] transition-colors cursor-pointer"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
