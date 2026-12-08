import React from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { BRANDS } from '@/data/brands';
import { ALL_CATEGORIES } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage, SneakerCategory } from '@/types/store';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const { cartCount, wishlist, user, setCartDrawerOpen } = useStore();
  const [promoVisible, setPromoVisible] = React.useState(true);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [brandsDropdownOpen, setBrandsDropdownOpen] = React.useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate({ name: 'catalog', query: searchTerm.trim() });
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const navTo = (page: AppPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setBrandsDropdownOpen(false);
  };

  const isCatalogActive = (col?: string) =>
    currentPage.name === 'catalog' && currentPage.collection === col && !currentPage.brandSlug && !currentPage.category;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E5E2DC]">
      {promoVisible && (
        <div className="h-9 bg-[#111111] text-[#FAF9F6] px-4 flex items-center justify-between text-[11px] tracking-[0.08em] uppercase">
          <span className="w-6 hidden sm:block" aria-hidden="true" />
          <p className="truncate text-center font-medium">
            Complimentary shipping across India over ₹7,500 · Use code <span className="font-mono-tabular font-semibold text-[#FB923C]">FORMA10</span> for 10% off
          </p>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Dismiss announcement"
            className="w-6 h-6 flex items-center justify-center text-[#FAF9F6]/70 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Brand Wordmark */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-[#111111] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => navTo({ name: 'home' })}
            className="text-xl sm:text-2xl font-extrabold tracking-[0.14em] uppercase font-display text-[#111111] cursor-pointer whitespace-nowrap"
          >
            FORMA
          </button>
        </div>

        {/* Center: Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.04em] text-[#111111]" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => navTo({ name: 'home' })}
            className={`py-2 whitespace-nowrap transition-colors cursor-pointer ${
              currentPage.name === 'home' ? 'text-[#EA580C] font-semibold' : 'hover:text-[#EA580C]'
            }`}
          >
            Discover
          </button>

          <button
            type="button"
            onClick={() => navTo({ name: 'catalog' })}
            className={`py-2 whitespace-nowrap transition-colors cursor-pointer ${
              isCatalogActive(undefined) ? 'text-[#EA580C] font-semibold' : 'hover:text-[#EA580C]'
            }`}
          >
            All Sneakers
          </button>

          <div
            className="relative"
            onMouseEnter={() => setBrandsDropdownOpen(true)}
            onMouseLeave={() => setBrandsDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setBrandsDropdownOpen((o) => !o)}
              className="py-2 whitespace-nowrap hover:text-[#EA580C] transition-colors cursor-pointer"
            >
              Brands
            </button>
            {brandsDropdownOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1 w-[520px] z-50">
                <div className="bg-[#FAF9F6] border border-[#E5E2DC] shadow-xl p-6 grid grid-cols-3 gap-x-6 gap-y-2.5">
                  {BRANDS.map((brand) => (
                    <button
                      key={brand.id}
                      type="button"
                      onClick={() => navTo({ name: 'catalog', brandSlug: brand.slug })}
                      className="text-left py-1 text-sm text-[#111111] hover:text-[#EA580C] transition-colors cursor-pointer"
                    >
                      {brand.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navTo({ name: 'catalog', collection: 'new' })}
            className={`py-2 whitespace-nowrap transition-colors cursor-pointer ${
              isCatalogActive('new') ? 'text-[#EA580C] font-semibold' : 'hover:text-[#EA580C]'
            }`}
          >
            New Arrivals
          </button>

          <button
            type="button"
            onClick={() => navTo({ name: 'catalog', collection: 'trending' })}
            className={`py-2 whitespace-nowrap transition-colors cursor-pointer ${
              isCatalogActive('trending') ? 'text-[#EA580C] font-semibold' : 'hover:text-[#EA580C]'
            }`}
          >
            Trending
          </button>

          <button
            type="button"
            onClick={() => navTo({ name: 'catalog', collection: 'limited' })}
            className={`py-2 whitespace-nowrap transition-colors cursor-pointer ${
              isCatalogActive('limited') ? 'text-[#EA580C] font-semibold' : 'hover:text-[#EA580C]'
            }`}
          >
            Limited Drops
          </button>
        </nav>

        {/* Right: Utility Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search sneakers"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#111111] hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => navTo({ name: 'account', tab: 'profile' })}
            aria-label={user ? `Account (${user.displayName})` : 'Sign in or account'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 px-2 text-[#111111] hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            <User className="w-5 h-5" />
            <span className="hidden xl:inline text-xs font-medium max-w-[96px] truncate">
              {user ? user.displayName.split(' ')[0] : 'Account'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navTo({ name: 'wishlist' })}
            aria-label={`Wishlist (${wishlist.length})`}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-[#111111] hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-2 right-1.5 min-w-[16px] h-4 px-1 bg-[#111111] text-[#FAF9F6] text-[10px] font-mono-tabular font-semibold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label={`Shopping bag (${cartCount})`}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 pl-2 pr-1 text-[#111111] hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-xs font-mono-tabular font-semibold">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5E2DC] bg-[#FAF9F6] px-4 sm:px-6 lg:px-10 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-[720px] mx-auto flex items-center gap-3">
            <Search className="w-4 h-4 text-[#5E5E66] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search 120+ sneakers by brand, model, or style (e.g. Nike Dunk, ASICS Kayano, High-Top)..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-[#111111] placeholder:text-[#5E5E66] focus:outline-none py-1.5"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="text-xs text-[#5E5E66] hover:text-[#111111] cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#EA580C] transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E2DC] bg-[#FAF9F6] max-h-[80vh] overflow-y-auto px-5 py-6 space-y-6">
          <form onSubmit={handleSearchSubmit} className="flex items-center border border-[#E5E2DC] bg-white px-3">
            <Search className="w-4 h-4 text-[#5E5E66] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search brands or sneakers..."
              className="w-full py-3 px-2.5 text-sm focus:outline-none"
            />
          </form>

          <div className="space-y-1">
            {[
              { label: 'Discover Storefront', page: { name: 'home' } as AppPage },
              { label: 'All Sneakers (120+)', page: { name: 'catalog' } as AppPage },
              { label: 'New Arrivals', page: { name: 'catalog', collection: 'new' } as AppPage },
              { label: 'Trending Now', page: { name: 'catalog', collection: 'trending' } as AppPage },
              { label: 'Best Sellers', page: { name: 'catalog', collection: 'bestsellers' } as AppPage },
              { label: 'Limited Edition', page: { name: 'catalog', collection: 'limited' } as AppPage },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navTo(item.page)}
                className="w-full text-left py-2.5 text-base font-medium text-[#111111] border-b border-[#E5E2DC]/60 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold mb-3">Shop by Brand</p>
            <div className="grid grid-cols-2 gap-2">
              {BRANDS.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => navTo({ name: 'catalog', brandSlug: brand.slug })}
                  className="text-left py-2 px-3 bg-[#F2F0EC] text-sm font-medium text-[#111111] cursor-pointer"
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#5E5E66] font-semibold mb-3">Styles</p>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.slice(0, 10).map((cat: SneakerCategory) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navTo({ name: 'catalog', category: cat })}
                  className="px-3 py-1.5 border border-[#E5E2DC] text-xs font-medium text-[#111111] cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
