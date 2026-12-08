import React from 'react';
import { Check } from 'lucide-react';
import { BRANDS } from '@/data/brands';
import { ALL_CATEGORIES } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import type { AppPage } from '@/types/store';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { newsletterEmail, subscribeNewsletter } = useStore();
  const [emailInput, setEmailInput] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setErrorMsg('');
    subscribeNewsletter(trimmed);
    setEmailInput('');
  };

  return (
    <footer className="bg-[#111111] text-[#FAF9F6] mt-20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/15">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'home' })}
              className="text-2xl font-extrabold tracking-[0.16em] uppercase font-display cursor-pointer"
            >
              FORMA
            </button>
            <p className="text-sm text-white/70 max-w-md leading-relaxed">
              Multi-brand sneaker destination curating technical runners, archival hardwood icons, skate classics, and modern minimalist court silhouettes across 12 leading footwear labels.
            </p>

            <div className="pt-2">
              <p className="text-xs uppercase tracking-[0.14em] text-white/60 font-semibold mb-3">
                Drop Alerts & Restock Dispatch
              </p>
              {newsletterEmail ? (
                <div className="flex items-center gap-2 text-sm text-[#FB923C] py-2">
                  <Check className="w-4 h-4" />
                  <span>Subscribed as {newsletterEmail}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email address for sneaker drop alerts"
                    className="flex-1 bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#FB923C]"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#FAF9F6] text-[#111111] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] hover:text-white transition-colors cursor-pointer"
                  >
                    Subscribe
                  </button>
                </form>
              )}
              {errorMsg && <p className="mt-2 text-xs text-[#FB923C]">{errorMsg}</p>}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-white/50 font-semibold mb-4">Brands</p>
              <ul className="space-y-2 text-sm text-white/80">
                {BRANDS.slice(0, 6).map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'catalog', brandSlug: b.slug })}
                      className="hover:text-[#FB923C] transition-colors cursor-pointer"
                    >
                      {b.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-white/50 font-semibold mb-4">More Brands</p>
              <ul className="space-y-2 text-sm text-white/80">
                {BRANDS.slice(6, 12).map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'catalog', brandSlug: b.slug })}
                      className="hover:text-[#FB923C] transition-colors cursor-pointer"
                    >
                      {b.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs uppercase tracking-[0.14em] text-white/50 font-semibold mb-4">Styles</p>
              <ul className="space-y-2 text-sm text-white/80">
                {ALL_CATEGORIES.slice(0, 6).map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'catalog', category: cat })}
                      className="hover:text-[#FB923C] transition-colors cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} FORMA Multi-Brand Footwear Storefront. Demo Checkout Enabled.</p>
          <div className="flex flex-wrap gap-6">
            <button type="button" onClick={() => onNavigate({ name: 'catalog' })} className="hover:text-white cursor-pointer">
              All Sneakers
            </button>
            <button type="button" onClick={() => onNavigate({ name: 'wishlist' })} className="hover:text-white cursor-pointer">
              Wishlist
            </button>
            <button type="button" onClick={() => onNavigate({ name: 'account', tab: 'orders' })} className="hover:text-white cursor-pointer">
              Order History
            </button>
            <button type="button" onClick={() => onNavigate({ name: 'cart' })} className="hover:text-white cursor-pointer">
              Shopping Bag
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
