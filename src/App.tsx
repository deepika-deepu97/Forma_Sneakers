import React from 'react';
import { CartDrawer } from '@/components/CartDrawer';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { StoreProvider } from '@/context/StoreContext';
import { AccountPage } from '@/pages/AccountPage';
import { CartPage } from '@/pages/CartPage';
import { CatalogPage } from '@/pages/CatalogPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { HomePage } from '@/pages/HomePage';
import { OrderConfirmationPage } from '@/pages/OrderConfirmationPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { WishlistPage } from '@/pages/WishlistPage';
import type { AppPage } from '@/types/store';

function AppShell() {
  const [page, setPage] = React.useState<AppPage>({ name: 'home' });

  const navigate = React.useCallback((next: AppPage) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111111]">
      <Header currentPage={page} onNavigate={navigate} />

      <div className="flex-1">
        {page.name === 'home' && <HomePage onNavigate={navigate} />}
        {page.name === 'catalog' && (
          <CatalogPage
            initialBrandSlug={page.brandSlug}
            initialCategory={page.category}
            initialCollection={page.collection}
            initialQuery={page.query}
            onNavigate={navigate}
          />
        )}
        {page.name === 'product' && (
          <ProductDetailPage productSlug={page.productSlug} onNavigate={navigate} />
        )}
        {page.name === 'cart' && <CartPage onNavigate={navigate} />}
        {page.name === 'wishlist' && <WishlistPage onNavigate={navigate} />}
        {page.name === 'checkout' && <CheckoutPage onNavigate={navigate} />}
        {page.name === 'order-confirmation' && (
          <OrderConfirmationPage orderId={page.orderId} onNavigate={navigate} />
        )}
        {page.name === 'account' && <AccountPage initialTab={page.tab} onNavigate={navigate} />}
      </div>

      <Footer onNavigate={navigate} />
      <CartDrawer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
