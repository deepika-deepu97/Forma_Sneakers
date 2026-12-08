import React from 'react';
import { LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { AppPage } from '@/types/store';
import { formatINR } from '@/utils/formatCurrency';

interface AccountPageProps {
  initialTab?: 'profile' | 'orders' | 'addresses' | 'wishlist';
  onNavigate: (page: AppPage) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ initialTab = 'profile', onNavigate }) => {
  const {
    user,
    authError,
    orders,
    addresses,
    wishlist,
    loginWithGoogle,
    loginDemoAccount,
    logout,
    updateProfilePhone,
    addAddress,
    removeAddress,
    setDefaultAddress,
  } = useStore();

  const [activeTab, setActiveTab] = React.useState<'profile' | 'orders' | 'addresses'>(
    initialTab === 'wishlist' ? 'profile' : initialTab,
  );

  // Demo Sign-In / Sign-Up Form State
  const [demoMode, setDemoMode] = React.useState<'login' | 'signup'>('login');
  const [demoName, setDemoName] = React.useState('');
  const [demoEmail, setDemoEmail] = React.useState('');

  // Profile Edit State
  const [editName, setEditName] = React.useState(user?.displayName ?? '');
  const [editPhone, setEditPhone] = React.useState(user?.phone ?? '');
  const [profileSavedMsg, setProfileSavedMsg] = React.useState('');

  // Address Form State
  const [showAddrForm, setShowAddrForm] = React.useState(false);
  const [addrLabel, setAddrLabel] = React.useState('Home');
  const [addrName, setAddrName] = React.useState('');
  const [addrPhone, setAddrPhone] = React.useState('');
  const [addrLine1, setAddrLine1] = React.useState('');
  const [addrCity, setAddrCity] = React.useState('');
  const [addrState, setAddrState] = React.useState('');
  const [addrPin, setAddrPin] = React.useState('');

  React.useEffect(() => {
    if (initialTab === 'wishlist') {
      onNavigate({ name: 'wishlist' });
      return;
    }
    setActiveTab(initialTab);
  }, [initialTab, onNavigate]);

  React.useEffect(() => {
    setEditName(user?.displayName ?? '');
    setEditPhone(user?.phone ?? '');
    setAddrName(user?.displayName ?? '');
    setAddrPhone(user?.phone ?? '');
  }, [user]);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoEmail.trim()) return;
    loginDemoAccount(demoName.trim() || demoEmail.split('@')[0], demoEmail.trim());
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfilePhone(editPhone, editName);
    setProfileSavedMsg('Profile saved.');
    setTimeout(() => setProfileSavedMsg(''), 2500);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine1.trim() || !addrCity.trim() || !addrPin.trim()) return;
    await addAddress({
      label: addrLabel,
      fullName: addrName || user?.displayName || 'Customer',
      phone: addrPhone || '+91 98201 44510',
      line1: addrLine1,
      city: addrCity,
      state: addrState || 'Maharashtra',
      postalCode: addrPin,
      isDefault: addresses.length === 0,
    });
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
    setShowAddrForm(false);
  };

  if (!user) {
    return (
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <div className="border border-[#E5E2DC] bg-white p-6 sm:p-10 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
              FORMA Member Access
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold font-display text-[#111111]">
              Sign In or Create Account
            </h1>
            <p className="mt-2 text-sm text-[#5E5E66]">
              Sign in with Google to sync your cart, wishlist, addresses, and orders across sessions via Firebase, or explore instantly with a clearly labeled local Demo Account.
            </p>
          </div>

          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full py-3.5 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] transition-colors cursor-pointer"
          >
            Continue with Google (Firebase Auth)
          </button>

          {authError && (
            <p className="text-xs text-[#e11d48] bg-[#e11d48]/5 p-3 border border-[#e11d48]/20">
              {authError}
            </p>
          )}

          <div className="relative py-2 flex items-center">
            <div className="flex-grow border-t border-[#E5E2DC]" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-[0.12em] text-[#5E5E66]">
              Or Local Demo Account
            </span>
            <div className="flex-grow border-t border-[#E5E2DC]" />
          </div>

          <div className="flex gap-2 border-b border-[#E5E2DC] pb-2">
            <button
              type="button"
              onClick={() => setDemoMode('login')}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer ${
                demoMode === 'login' ? 'bg-[#111111] text-[#FAF9F6]' : 'text-[#5E5E66]'
              }`}
            >
              Demo Login
            </button>
            <button
              type="button"
              onClick={() => setDemoMode('signup')}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer ${
                demoMode === 'signup' ? 'bg-[#111111] text-[#FAF9F6]' : 'text-[#5E5E66]'
              }`}
            >
              Demo Sign Up
            </button>
          </div>

          <form onSubmit={handleDemoSubmit} className="space-y-4">
            {demoMode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={demoName}
                  onChange={(e) => setDemoName(e.target.value)}
                  placeholder="Rohan Kulkarni"
                  className="w-full border border-[#E5E2DC] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1">
                Demo Email *
              </label>
              <input
                type="email"
                required
                value={demoEmail}
                onChange={(e) => setDemoEmail(e.target.value)}
                placeholder="sneakerhead@forma.demo"
                className="w-full border border-[#E5E2DC] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 border border-[#111111] text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:bg-[#F2F0EC] transition-colors cursor-pointer"
            >
              {demoMode === 'login' ? 'Enter with Demo Account' : 'Create Local Demo Profile'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="pb-6 border-b border-[#E5E2DC] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66] font-semibold">
            {user.isDemoAuth ? 'Demo Account Session (Local)' : 'Verified Google Account (Firestore Synced)'}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold font-display text-[#111111]">
            Welcome, {user.displayName}
          </h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="px-4 py-2.5 border border-[#E5E2DC] text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] hover:border-[#111111] flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 py-6 border-b border-[#E5E2DC]">
        {(
          [
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] flex items-center gap-2 border cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                  : 'border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {tab.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onNavigate({ name: 'wishlist' })}
          className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] border border-[#E5E2DC] text-[#111111] hover:border-[#111111] cursor-pointer"
        >
          Wishlist ({wishlist.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-8">
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="max-w-lg border border-[#E5E2DC] bg-white p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold font-display text-[#111111]">Account Details</h2>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full border border-[#E5E2DC] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1">
                Email
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full border border-[#E5E2DC] bg-[#F2F0EC] px-3.5 py-2.5 text-sm text-[#5E5E66]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5E5E66] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="+91 98201 44510"
                className="w-full border border-[#E5E2DC] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="px-6 py-3 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#EA580C] cursor-pointer"
              >
                Save Changes
              </button>
              {profileSavedMsg && <span className="text-xs text-[#15803d] font-medium">{profileSavedMsg}</span>}
            </div>
          </form>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="p-12 bg-[#F2F0EC] border border-[#E5E2DC] text-center">
                <p className="text-base font-semibold text-[#111111]">No orders placed yet</p>
                <p className="text-sm text-[#5E5E66] mt-1">
                  Completed demo orders will appear here with full itemized receipts.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'catalog' })}
                  className="mt-5 px-6 py-3 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="border border-[#E5E2DC] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.12em] text-[#5E5E66] font-mono-tabular">
                      #{order.orderNumber} · {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </p>
                    <p className="mt-1 text-base font-bold text-[#111111]">
                      {order.items.map((i) => `${i.brandName} ${i.productName} (${i.size})`).join(', ')}
                    </p>
                    <p className="text-xs text-[#5E5E66] mt-1">
                      Deliver to {order.shippingAddress.city}, {order.shippingAddress.state} · Status: {order.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-base font-mono-tabular font-bold text-[#111111]">
                      {formatINR(order.total)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'order-confirmation', orderId: order.id })}
                      className="px-4 py-2 border border-[#111111] text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#111111] hover:text-[#FAF9F6] cursor-pointer"
                    >
                      Receipt
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-display text-[#111111]">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={() => setShowAddrForm((v) => !v)}
                className="px-4 py-2.5 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.1em] flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Address
              </button>
            </div>

            {showAddrForm && (
              <form onSubmit={handleAddAddress} className="border border-[#E5E2DC] bg-white p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                <input
                  type="text"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (Home / Work)"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  placeholder="Recipient Name"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrLine1}
                  onChange={(e) => setAddrLine1(e.target.value)}
                  placeholder="Street / Flat / Building *"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City *"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  placeholder="State"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrPin}
                  onChange={(e) => setAddrPin(e.target.value)}
                  placeholder="PIN Code *"
                  className="border border-[#E5E2DC] px-3 py-2.5 text-sm font-mono-tabular"
                />
                <div className="sm:col-span-2 flex gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#111111] text-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                  >
                    Save Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm(false)}
                    className="px-4 py-2.5 border border-[#E5E2DC] text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {addresses.length === 0 ? (
                <p className="text-sm text-[#5E5E66]">No saved addresses yet.</p>
              ) : (
                addresses.map((addr) => (
                  <div key={addr.id} className="border border-[#E5E2DC] bg-white p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#EA580C]">
                        {addr.label} {addr.isDefault ? '· Default' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        aria-label="Delete address"
                        className="text-[#5E5E66] hover:text-[#e11d48] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-[#111111]">{addr.fullName}</p>
                    <p className="text-xs text-[#5E5E66]">
                      {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-xs font-mono-tabular text-[#5E5E66]">{addr.phone}</p>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        className="pt-2 text-xs font-semibold underline underline-offset-4 text-[#111111] cursor-pointer"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
