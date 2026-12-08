import React from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutFirebase,
  testConnection,
} from '@/lib/firebase';
import { PRODUCT_BY_ID } from '@/data/products';
import type {
  Address,
  CartItem,
  DemoPaymentMethod,
  Order,
  OrderLineItem,
  UserProfile,
  WishlistEntry,
} from '@/types/store';

const LS_CART = 'forma_cart_v1';
const LS_WISHLIST = 'forma_wishlist_v1';
const LS_RECENT = 'forma_recent_v1';
const LS_ADDRESSES = 'forma_addresses_v1';
const LS_ORDERS = 'forma_orders_v1';
const LS_DEMO_USER = 'forma_demo_user_v1';
const LS_NEWSLETTER = 'forma_newsletter_v1';

const PROMO_CODES: Record<string, number> = {
  FORMA10: 0.1,
  SNEAKER500: 500,
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON<T>(key: string, val: T) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota issues
  }
}

function makeCartDocId(productId: string, variantName: string, size: string): string {
  return `${productId}__${variantName.replace(/[^a-zA-Z0-9_-]/g, '_')}__${size.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

function makeSafeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

interface StoreContextValue {
  authReady: boolean;
  user: UserProfile | null;
  authError: string | null;
  isCartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlist: WishlistEntry[];
  recentlyViewedIds: string[];
  addresses: Address[];
  orders: Order[];
  newsletterEmail: string | null;
  addToCart: (input: { productId: string; variantName: string; size: string; quantity?: number; unitPrice: number }) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string, variantName?: string, forceState?: boolean) => void;
  recordRecentlyViewed: (productId: string) => void;
  addAddress: (addr: Omit<Address, 'id'>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  updateProfilePhone: (phone: string, displayName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginDemoAccount: (name: string, email: string) => void;
  logout: () => Promise<void>;
  placeDemoOrder: (params: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: Omit<Address, 'id' | 'isDefault'>;
    promoCode: string;
    paymentMethod: DemoPaymentMethod;
  }) => Promise<Order>;
  calculateDiscount: (subtotal: number, promoCode: string) => { valid: boolean; amount: number; normalizedCode: string };
  subscribeNewsletter: (email: string) => void;
}

const StoreContext = React.createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = React.useState(false);
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(null);
  const [demoUser, setDemoUser] = React.useState<UserProfile | null>(() => loadJSON<UserProfile | null>(LS_DEMO_USER, null));
  const [profileExtra, setProfileExtra] = React.useState<{ phone?: string; displayName?: string }>({});
  const [authError, setAuthError] = React.useState<string | null>(null);

  const [cart, setCart] = React.useState<CartItem[]>(() => loadJSON<CartItem[]>(LS_CART, []));
  const [wishlist, setWishlist] = React.useState<WishlistEntry[]>(() => loadJSON<WishlistEntry[]>(LS_WISHLIST, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = React.useState<string[]>(() => loadJSON<string[]>(LS_RECENT, []));
  const [addresses, setAddresses] = React.useState<Address[]>(() => loadJSON<Address[]>(LS_ADDRESSES, []));
  const [orders, setOrders] = React.useState<Order[]>(() => loadJSON<Order[]>(LS_ORDERS, []));
  const [newsletterEmail, setNewsletterEmail] = React.useState<string | null>(() => loadJSON<string | null>(LS_NEWSLETTER, null));
  const [isCartDrawerOpen, setCartDrawerOpen] = React.useState(false);

  // Test Firestore connectivity once on boot
  React.useEffect(() => {
    testConnection();
  }, []);

  // Subscribe to Firebase Auth state
  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (!fbUser) return;

      const uid = fbUser.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, {
            uid,
            displayName: fbUser.displayName || 'FORMA Member',
            email: fbUser.email || 'member@forma.store',
            phone: fbUser.phoneNumber || '',
            photoURL: fbUser.photoURL || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfileExtra({ displayName: fbUser.displayName || 'FORMA Member', phone: fbUser.phoneNumber || '' });
        } else {
          const data = snap.data();
          setProfileExtra({
            displayName: typeof data.displayName === 'string' ? data.displayName : fbUser.displayName || 'FORMA Member',
            phone: typeof data.phone === 'string' ? data.phone : '',
          });
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        } catch {
          // Graceful fallback to local state if rules/network reject
        }
      }

      // Load user's cloud wishlist, cart, addresses, and orders
      try {
        const [wishSnap, cartSnap, addrSnap, orderSnap] = await Promise.all([
          getDocs(query(collection(db, `users/${uid}/wishlist`), where('userId', '==', uid), limit(50))),
          getDocs(query(collection(db, `users/${uid}/cart`), where('userId', '==', uid), limit(50))),
          getDocs(query(collection(db, `users/${uid}/addresses`), where('userId', '==', uid), limit(20))),
          getDocs(query(collection(db, 'orders'), where('userId', '==', uid), limit(30))),
        ]);

        if (!wishSnap.empty) {
          const cloudWish: WishlistEntry[] = wishSnap.docs.map((d) => {
            const data = d.data();
            return {
              productId: String(data.productId),
              variantName: String(data.variantName || 'Default'),
              addedAt: Date.now(),
            };
          });
          setWishlist(cloudWish);
        }

        if (!cartSnap.empty) {
          const cloudCart: CartItem[] = cartSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              productId: String(data.productId),
              variantName: String(data.variantName),
              size: String(data.size),
              quantity: Number(data.quantity) || 1,
              unitPrice: Number(data.unitPrice) || 0,
            };
          });
          setCart(cloudCart);
        }

        if (!addrSnap.empty) {
          const cloudAddrs: Address[] = addrSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              label: String(data.label),
              fullName: String(data.fullName),
              phone: String(data.phone),
              line1: String(data.line1),
              line2: data.line2 ? String(data.line2) : undefined,
              city: String(data.city),
              state: String(data.state),
              postalCode: String(data.postalCode),
              isDefault: Boolean(data.isDefault),
            };
          });
          setAddresses(cloudAddrs);
        }

        if (!orderSnap.empty) {
          const cloudOrders: Order[] = orderSnap.docs
            .map((d) => {
              const data = d.data();
              const createdIso =
                data.createdAt && typeof data.createdAt.toDate === 'function'
                  ? data.createdAt.toDate().toISOString()
                  : new Date().toISOString();
              return {
                id: d.id,
                orderNumber: String(data.orderNumber),
                userId: String(data.userId),
                customerName: String(data.customerName),
                customerEmail: String(data.customerEmail),
                customerPhone: String(data.customerPhone),
                shippingAddress: data.shippingAddress as Omit<Address, 'id' | 'isDefault'>,
                items: (data.items as OrderLineItem[]) || [],
                subtotal: Number(data.subtotal) || 0,
                shippingFee: Number(data.shippingFee) || 0,
                discountAmount: Number(data.discountAmount) || 0,
                promoCode: String(data.promoCode || ''),
                total: Number(data.total) || 0,
                paymentMethod: (data.paymentMethod as DemoPaymentMethod) || 'demo-upi',
                status: (data.status as Order['status']) || 'confirmed',
                isDemoOrder: true as const,
                createdAt: createdIso,
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setOrders(cloudOrders);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
        } catch {
          // Local storage remains intact
        }
      }
    });
    return unsub;
  }, []);

  React.useEffect(() => {
    saveJSON(LS_CART, cart);
  }, [cart]);

  React.useEffect(() => {
    saveJSON(LS_WISHLIST, wishlist);
  }, [wishlist]);

  React.useEffect(() => {
    saveJSON(LS_RECENT, recentlyViewedIds);
  }, [recentlyViewedIds]);

  React.useEffect(() => {
    saveJSON(LS_ADDRESSES, addresses);
  }, [addresses]);

  React.useEffect(() => {
    saveJSON(LS_ORDERS, orders);
  }, [orders]);

  React.useEffect(() => {
    saveJSON(LS_DEMO_USER, demoUser);
  }, [demoUser]);

  const user: UserProfile | null = React.useMemo(() => {
    if (firebaseUser) {
      return {
        uid: firebaseUser.uid,
        displayName: profileExtra.displayName || firebaseUser.displayName || 'FORMA Member',
        email: firebaseUser.email || 'member@forma.store',
        phone: profileExtra.phone || firebaseUser.phoneNumber || '',
        photoURL: firebaseUser.photoURL || undefined,
        isDemoAuth: false,
      };
    }
    return demoUser;
  }, [firebaseUser, demoUser, profileExtra]);

  const addToCart: StoreContextValue['addToCart'] = ({ productId, variantName, size, quantity = 1, unitPrice }) => {
    const itemId = makeCartDocId(productId, variantName, size);
    const product = PRODUCT_BY_ID[productId];
    const sizeInfo = product?.sizes.find((s) => s.label === size);
    const maxStock = Math.min(20, sizeInfo?.stock ?? 10);

    let nextQty = Math.min(maxStock, Math.max(1, quantity));
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        nextQty = Math.min(maxStock, existing.quantity + quantity);
        return prev.map((i) => (i.id === itemId ? { ...i, quantity: nextQty, unitPrice } : i));
      }
      return [...prev, { id: itemId, productId, variantName, size, quantity: nextQty, unitPrice }];
    });

    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      const ref = doc(db, `users/${uid}/cart`, itemId);
      setDoc(ref, {
        userId: uid,
        productId,
        variantName,
        size,
        quantity: nextQty,
        unitPrice,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/cart/${itemId}`);
        } catch {
          // handled gracefully
        }
      });
    }
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    const existing = cart.find((i) => i.id === itemId);
    const product = existing ? PRODUCT_BY_ID[existing.productId] : undefined;
    const sizeInfo = product?.sizes.find((s) => s.label === existing?.size);
    const maxStock = Math.min(20, sizeInfo?.stock ?? 10);
    const clamped = Math.min(maxStock, Math.max(1, Math.round(quantity)));

    setCart((prev) => prev.map((item) => (item.id === itemId ? { ...item, quantity: clamped } : item)));

    if (firebaseUser?.emailVerified && existing) {
      const uid = firebaseUser.uid;
      const ref = doc(db, `users/${uid}/cart`, itemId);
      updateDoc(ref, {
        quantity: clamped,
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/cart/${itemId}`);
        } catch {
          // fallback local
        }
      });
    }
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      deleteDoc(doc(db, `users/${uid}/cart`, itemId)).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.DELETE, `users/${uid}/cart/${itemId}`);
        } catch {
          // fallback local
        }
      });
    }
  };

  const clearCart = () => {
    const prevItems = [...cart];
    setCart([]);
    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      prevItems.forEach((item) => {
        deleteDoc(doc(db, `users/${uid}/cart`, item.id)).catch(() => {});
      });
    }
  };

  const isWishlisted = (productId: string) => wishlist.some((w) => w.productId === productId);

  const toggleWishlist = (productId: string, variantName = 'Default', forceState?: boolean) => {
    const currentlySaved = wishlist.some((w) => w.productId === productId);
    const nextSaved = typeof forceState === 'boolean' ? forceState : !currentlySaved;
    if (nextSaved === currentlySaved) return;

    if (nextSaved) {
      setWishlist((prev) => [{ productId, variantName, addedAt: Date.now() }, ...prev.filter((w) => w.productId !== productId)]);
      if (firebaseUser?.emailVerified) {
        const uid = firebaseUser.uid;
        setDoc(doc(db, `users/${uid}/wishlist`, productId), {
          userId: uid,
          productId,
          variantName,
          addedAt: serverTimestamp(),
        }).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.CREATE, `users/${uid}/wishlist/${productId}`);
          } catch {
            // fallback local
          }
        });
      }
    } else {
      setWishlist((prev) => prev.filter((w) => w.productId !== productId));
      if (firebaseUser?.emailVerified) {
        const uid = firebaseUser.uid;
        deleteDoc(doc(db, `users/${uid}/wishlist`, productId)).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.DELETE, `users/${uid}/wishlist/${productId}`);
          } catch {
            // fallback local
          }
        });
      }
    }
  };

  const recordRecentlyViewed = React.useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 10));
  }, []);

  const addAddress = async (addr: Omit<Address, 'id'>) => {
    const id = makeSafeId('addr');
    const newAddr: Address = { ...addr, id };
    setAddresses((prev) => {
      const cleaned = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [newAddr, ...cleaned];
    });

    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      try {
        await setDoc(doc(db, `users/${uid}/addresses`, id), {
          userId: uid,
          label: addr.label.slice(0, 40),
          fullName: addr.fullName.slice(0, 100),
          phone: addr.phone.slice(0, 20),
          line1: addr.line1.slice(0, 160),
          ...(addr.line2 ? { line2: addr.line2.slice(0, 160) } : {}),
          city: addr.city.slice(0, 80),
          state: addr.state.slice(0, 80),
          postalCode: addr.postalCode.slice(0, 20),
          isDefault: addr.isDefault,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/addresses/${id}`);
        } catch {
          // local maintained
        }
      }
    }
  };

  const removeAddress = async (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      try {
        await deleteDoc(doc(db, `users/${uid}/addresses`, id));
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, `users/${uid}/addresses/${id}`);
        } catch {
          // local maintained
        }
      }
    }
  };

  const setDefaultAddress = async (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      try {
        await updateDoc(doc(db, `users/${uid}/addresses`, id), {
          isDefault: true,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/addresses/${id}`);
        } catch {
          // local maintained
        }
      }
    }
  };

  const updateProfilePhone = async (phone: string, displayName: string) => {
    setProfileExtra({ phone, displayName });
    if (demoUser && !firebaseUser) {
      setDemoUser({ ...demoUser, phone, displayName });
    }
    if (firebaseUser?.emailVerified) {
      const uid = firebaseUser.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: displayName.trim().slice(0, 100) || 'FORMA Member',
          phone: phone.slice(0, 30),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        } catch {
          // local updated
        }
      }
    }
  };

  const loginWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
      setDemoUser(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    }
  };

  const loginDemoAccount = (name: string, email: string) => {
    setAuthError(null);
    setDemoUser({
      uid: `demo_${email.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 24)}`,
      displayName: name.trim() || 'Demo Member',
      email: email.trim(),
      phone: '+91 98201 44510',
      isDemoAuth: true,
    });
  };

  const logout = async () => {
    setDemoUser(null);
    setProfileExtra({});
    if (firebaseUser) {
      await signOutFirebase();
    }
  };

  const calculateDiscount = (subtotal: number, promoCode: string) => {
    const normalizedCode = promoCode.trim().toUpperCase();
    const rule = PROMO_CODES[normalizedCode];
    if (!rule || subtotal <= 0) {
      return { valid: false, amount: 0, normalizedCode };
    }
    const amount = rule < 1 ? Math.round(subtotal * rule) : Math.min(subtotal, rule);
    return { valid: true, amount, normalizedCode };
  };

  const placeDemoOrder: StoreContextValue['placeDemoOrder'] = async ({
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    promoCode,
    paymentMethod,
  }) => {
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const shippingFee = subtotal >= 7500 || subtotal === 0 ? 0 : 250;
    const disc = calculateDiscount(subtotal, promoCode);
    const total = Math.max(0, subtotal + shippingFee - disc.amount);

    const items: OrderLineItem[] = cart.map((item) => {
      const prod = PRODUCT_BY_ID[item.productId];
      return {
        productId: item.productId,
        productName: prod?.name ?? item.productId,
        brandName: prod?.brandName ?? 'FORMA',
        variantName: item.variantName,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      };
    });

    const orderId = makeSafeId('ord');
    const orderNumber = `FRM-${Math.floor(100000 + Math.random() * 899999)}`;
    const uid = user?.uid ?? 'guest_demo';

    const order: Order = {
      id: orderId,
      orderNumber,
      userId: uid,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      shippingAddress: {
        label: shippingAddress.label || 'Delivery',
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        line1: shippingAddress.line1.trim(),
        ...(shippingAddress.line2?.trim() ? { line2: shippingAddress.line2.trim() } : {}),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
      },
      items,
      subtotal,
      shippingFee,
      discountAmount: disc.amount,
      promoCode: disc.valid ? disc.normalizedCode : '',
      total,
      paymentMethod,
      status: 'confirmed',
      isDemoOrder: true,
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [order, ...prev]);

    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'orders', orderId), {
          orderNumber,
          userId: firebaseUser.uid,
          customerName: order.customerName.slice(0, 100),
          customerEmail: order.customerEmail.slice(0, 200),
          customerPhone: order.customerPhone.slice(0, 20),
          shippingAddress: order.shippingAddress,
          items: order.items.slice(0, 25),
          subtotal,
          shippingFee,
          discountAmount: disc.amount,
          promoCode: order.promoCode.slice(0, 32),
          total,
          paymentMethod,
          status: 'confirmed',
          isDemoOrder: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
        } catch {
          // Local order confirmed even if cloud write fails
        }
      }
    }

    clearCart();
    return order;
  };

  const subscribeNewsletter = (email: string) => {
    const clean = email.trim();
    setNewsletterEmail(clean);
    saveJSON(LS_NEWSLETTER, clean);
  };

  const cartCount = React.useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotal = React.useMemo(() => cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0), [cart]);

  return (
    <StoreContext.Provider
      value={{
        authReady,
        user,
        authError,
        isCartDrawerOpen,
        setCartDrawerOpen,
        cart,
        cartCount,
        cartSubtotal,
        wishlist,
        recentlyViewedIds,
        addresses,
        orders,
        newsletterEmail,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        isWishlisted,
        toggleWishlist,
        recordRecentlyViewed,
        addAddress,
        removeAddress,
        setDefaultAddress,
        updateProfilePhone,
        loginWithGoogle,
        loginDemoAccount,
        logout,
        placeDemoOrder,
        calculateDiscount,
        subscribeNewsletter,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
