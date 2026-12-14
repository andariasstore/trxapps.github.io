import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';
import {
  AVAILABLE_VOUCHERS,
  INITIAL_NOTIFICATIONS,
  PAYMENT_METHODS,
  PRODUCTS_API_URL
} from '../constants/storeData';
import {
  BottomSheetType,
  CartItem,
  DeliverySpeed,
  DialogData,
  MainTab,
  MappedProduct,
  ModalData,
  NotificationItem,
  Order,
  PaymentMethodId,
  ProductVariant,
  RawProductItem,
  ShellMode,
  ShippingForm,
  SortOption,
  StandalonePage,
  ToastData
} from '../types/store';
import {
  extractShortCategory,
  loadStoredJson,
  mapRawProductsToSchema
} from '../utils/productMapper';

interface StoreContextValue {
  // Catalog
  mappedProducts: MappedProduct[];
  isLoadingProducts: boolean;
  fetchError: string | null;
  fetchProductsFromAPI: () => Promise<void>;

  // Navigation & Shell
  shellMode: ShellMode;
  activeTab: MainTab;
  standalonePage: StandalonePage;
  selectedGroupId: string | null;
  selectedOrderId: string | null;
  handleBack: () => void;
  switchMainTab: (tab: MainTab) => void;
  openProductDetail: (itemGroupId: string) => void;
  openCartPage: () => void;
  openCheckoutPage: () => void;
  openOrderDetail: (orderId: string) => void;

  // PDP Selection
  selectedVariantIdx: number;
  setSelectedVariantIdx: React.Dispatch<React.SetStateAction<number>>;
  selectedImageIdx: number;
  setSelectedImageIdx: React.Dispatch<React.SetStateAction<number>>;
  pdpQuantity: number;
  setPdpQuantity: React.Dispatch<React.SetStateAction<number>>;
  selectedProduct: MappedProduct | null;
  activeVariant: ProductVariant | undefined;

  // Overlays
  activeModal: ModalData | null;
  setActiveModal: React.Dispatch<React.SetStateAction<ModalData | null>>;
  activeBottomSheet: BottomSheetType;
  setActiveBottomSheet: React.Dispatch<React.SetStateAction<BottomSheetType>>;
  isDrawerOpen: boolean;
  setIsDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeDialog: DialogData | null;
  setActiveDialog: React.Dispatch<React.SetStateAction<DialogData | null>>;
  isPopoverOpen: boolean;
  setIsPopoverOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeTooltip: string | null;
  setActiveTooltip: React.Dispatch<React.SetStateAction<string | null>>;
  toast: ToastData | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
  globalLoadingOverlay: boolean;

  // Cart, Orders, Wishlist, Recently Viewed, Notifications
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  orders: Order[];
  selectedOrder: Order | null;
  wishlist: string[];
  recentlyViewed: string[];
  setRecentlyViewed: React.Dispatch<React.SetStateAction<string[]>>;
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  unreadNotifCount: number;

  // Filters
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  selectedBrand: string;
  setSelectedBrand: React.Dispatch<React.SetStateAction<string>>;
  sortBy: SortOption;
  setSortBy: React.Dispatch<React.SetStateAction<SortOption>>;
  inStockOnly: boolean;
  setInStockOnly: React.Dispatch<React.SetStateAction<boolean>>;

  // Derived Catalog Lists
  categories: string[];
  brands: string[];
  filteredProducts: MappedProduct[];
  recentProducts: MappedProduct[];
  savedProducts: MappedProduct[];

  // Promo & Checkout
  promoCodeInput: string;
  setPromoCodeInput: React.Dispatch<React.SetStateAction<string>>;
  appliedVoucherCode: string | null;
  setAppliedVoucherCode: React.Dispatch<React.SetStateAction<string | null>>;
  shippingForm: ShippingForm;
  setShippingForm: React.Dispatch<React.SetStateAction<ShippingForm>>;
  deliverySpeed: DeliverySpeed;
  setDeliverySpeed: React.Dispatch<React.SetStateAction<DeliverySpeed>>;
  orderNote: string;
  setOrderNote: React.Dispatch<React.SetStateAction<string>>;
  paymentMethod: PaymentMethodId;
  setPaymentMethod: React.Dispatch<React.SetStateAction<PaymentMethodId>>;
  paymentChannel: string;
  setPaymentChannel: React.Dispatch<React.SetStateAction<string>>;

  // Cart Totals
  cartCount: number;
  cartSubtotal: number;
  promoDiscount: number;
  discountedSubtotal: number;
  shippingFee: number;
  taxAmount: number;
  cartTotal: number;

  // Actions
  handleAddToCart: (
    mappedProduct: MappedProduct,
    variant: ProductVariant,
    quantityToAdd?: number
  ) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeCartItem: (key: string) => void;
  applyVoucherCode: (rawCode: string) => void;
  toggleWishlist: (
    itemGroupId: string,
    e?: React.MouseEvent<HTMLButtonElement>
  ) => void;
  handlePlaceOrder: () => void;
  handleReorder: (order: Order) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // 1. Live API Catalog State
  const [mappedProducts, setMappedProducts] = useState<MappedProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchProductsFromAPI = useCallback(async () => {
    setIsLoadingProducts(true);
    setFetchError(null);
    try {
      const response = await fetch(PRODUCTS_API_URL, {
        method: 'GET',
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to load product catalog`);
      }

      const json = await response.json();
      const rawArray: RawProductItem[] = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.products)
        ? json.products
        : [];

      const mapped = mapRawProductsToSchema(rawArray);
      setMappedProducts(mapped);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'An error occurred while fetching API data.';
      setFetchError(message);
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchProductsFromAPI();
  }, [fetchProductsFromAPI]);

  // 2. React Router Navigation
  const location = useLocation();
  const navigate = useNavigate();

  const productMatch = matchPath('/product/:groupId', location.pathname);
  const orderMatch = matchPath('/order/:orderId', location.pathname);
  const isCartRoute = location.pathname === '/cart';
  const isCheckoutRoute = location.pathname === '/checkout';

  const standalonePage: StandalonePage = productMatch
    ? 'productDetail'
    : isCartRoute
    ? 'cart'
    : isCheckoutRoute
    ? 'checkout'
    : orderMatch
    ? 'orderDetail'
    : null;

  const shellMode: ShellMode = standalonePage ? 'standalone' : 'app';

  const activeTab: MainTab =
    location.pathname === '/shop'
      ? 'shop'
      : location.pathname === '/profile'
      ? 'profile'
      : 'home';

  const selectedGroupId = productMatch?.params.groupId
    ? decodeURIComponent(productMatch.params.groupId)
    : null;
  const selectedOrderId = orderMatch?.params.orderId
    ? decodeURIComponent(orderMatch.params.orderId)
    : null;

  // Active Variant, Image & Quantity Selections
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [pdpQuantity, setPdpQuantity] = useState<number>(1);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedImageIdx(0);
    setPdpQuantity(1);
  }, [selectedGroupId]);

  // 3. Overlays System State
  const [activeModal, setActiveModal] = useState<ModalData | null>(null);
  const [activeBottomSheet, setActiveBottomSheet] =
    useState<BottomSheetType>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [activeDialog, setActiveDialog] = useState<DialogData | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [globalLoadingOverlay, setGlobalLoadingOverlay] =
    useState<boolean>(false);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setToast({ message, type });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // 4. Cart, Orders, Wishlist & Filter State
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStoredJson<CartItem[]>('istore_cart_v1', [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStoredJson<Order[]>('istore_orders_v1', [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadStoredJson<string[]>('istore_wishlist_v1', [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    loadStoredJson<string[]>('istore_recent_v1', [])
  );

  useEffect(() => {
    try {
      localStorage.setItem('istore_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('istore_orders_v1', JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('istore_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('istore_recent_v1', JSON.stringify(recentlyViewed));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentlyViewed]);

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  // Filter & Sort State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);

  // Promo Voucher State
  const [promoCodeInput, setPromoCodeInput] = useState<string>('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | null>(
    null
  );

  // Checkout Form State
  const [shippingForm, setShippingForm] = useState<ShippingForm>({
    fullName: 'Alex Rivera',
    address: '123 Jalan Ampang',
    city: 'Kuala Lumpur, 50450',
    phone: '+60 12-889 4412'
  });
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('standard');
  const [orderNote, setOrderNote] = useState<string>('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>('online_banking');
  const [paymentChannel, setPaymentChannel] = useState<string>('FPX Instant');

  // 5. Derived Data
  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    mappedProducts.forEach((p) => {
      set.add(extractShortCategory(p.Product_Information.product_type));
    });
    return Array.from(set);
  }, [mappedProducts]);

  const brands = useMemo(() => {
    const set = new Set<string>(['All']);
    mappedProducts.forEach((p) => {
      if (p.Product_Information.brand) set.add(p.Product_Information.brand);
    });
    return Array.from(set);
  }, [mappedProducts]);

  const filteredProducts = useMemo(() => {
    const list = mappedProducts.filter((prod) => {
      const cat = extractShortCategory(prod.Product_Information.product_type);
      const matchesCat = selectedCategory === 'All' || cat === selectedCategory;
      const matchesBrand =
        selectedBrand === 'All' ||
        prod.Product_Information.brand === selectedBrand;
      const matchesStock =
        !inStockOnly ||
        prod.Product_Status.availability?.toLowerCase() === 'in stock';
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        prod.Product_Information.title.toLowerCase().includes(q) ||
        prod.Product_Information.brand.toLowerCase().includes(q) ||
        prod.Product_Information.description.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchesCat && matchesBrand && matchesStock && matchesSearch;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => {
        const pa = a.Variants[0]?.sale_price ?? a.Variants[0]?.price ?? 0;
        const pb = b.Variants[0]?.sale_price ?? b.Variants[0]?.price ?? 0;
        return pa - pb;
      });
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => {
        const pa = a.Variants[0]?.sale_price ?? a.Variants[0]?.price ?? 0;
        const pb = b.Variants[0]?.sale_price ?? b.Variants[0]?.price ?? 0;
        return pb - pa;
      });
    }
    return list;
  }, [
    mappedProducts,
    selectedCategory,
    selectedBrand,
    inStockOnly,
    searchQuery,
    sortBy
  ]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) =>
          mappedProducts.find(
            (p) => p.Product_Information.item_group_id === id
          )
        )
        .filter((p): p is MappedProduct => Boolean(p)),
    [recentlyViewed, mappedProducts]
  );

  const savedProducts = useMemo(
    () =>
      wishlist
        .map((id) =>
          mappedProducts.find(
            (p) => p.Product_Information.item_group_id === id
          )
        )
        .filter((p): p is MappedProduct => Boolean(p)),
    [wishlist, mappedProducts]
  );

  const selectedProduct = useMemo(() => {
    if (!mappedProducts.length) return null;
    return (
      mappedProducts.find(
        (p) => p.Product_Information.item_group_id === selectedGroupId
      ) || mappedProducts[0]
    );
  }, [mappedProducts, selectedGroupId]);

  const activeVariant =
    selectedProduct?.Variants[selectedVariantIdx] ||
    selectedProduct?.Variants[0];

  useEffect(() => {
    if (!selectedGroupId || !mappedProducts.length) return;
    const exists = mappedProducts.some(
      (p) => p.Product_Information.item_group_id === selectedGroupId
    );
    if (!exists) return;
    setRecentlyViewed((prev) =>
      [selectedGroupId, ...prev.filter((id) => id !== selectedGroupId)].slice(
        0,
        10
      )
    );
  }, [selectedGroupId, mappedProducts]);

  const selectedOrder = useMemo(() => {
    return orders.find((o) => o.id === selectedOrderId) || orders[0] || null;
  }, [orders, selectedOrderId]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const promoDiscount = useMemo(() => {
    if (!appliedVoucherCode || cartSubtotal <= 0) return 0;
    const voucher = AVAILABLE_VOUCHERS.find(
      (v) => v.code === appliedVoucherCode
    );
    if (!voucher || cartSubtotal < voucher.minSpend) return 0;
    if (voucher.type === 'percent') {
      return Number(
        Math.min(150, (cartSubtotal * voucher.value) / 100).toFixed(2)
      );
    }
    if (voucher.type === 'fixed') {
      return Math.min(cartSubtotal, voucher.value);
    }
    return 0;
  }, [appliedVoucherCode, cartSubtotal]);

  const discountedSubtotal = useMemo(
    () => Math.max(0, Number((cartSubtotal - promoDiscount).toFixed(2))),
    [cartSubtotal, promoDiscount]
  );

  const shippingFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    if (deliverySpeed === 'express') {
      return appliedVoucherCode === 'FREESHIP' ? 10 : 25;
    }
    if (cartSubtotal >= 500 || appliedVoucherCode === 'FREESHIP') return 0;
    return 15;
  }, [cartSubtotal, deliverySpeed, appliedVoucherCode]);

  const taxAmount = Number((discountedSubtotal * 0.11).toFixed(2));
  const cartTotal = Number(
    (discountedSubtotal + shippingFee + taxAmount).toFixed(2)
  );

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  // 6. Navigation Helpers
  const handleBack = useCallback(() => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate('/');
    }
  }, [location.key, navigate]);

  const switchMainTab = useCallback(
    (tab: MainTab) => {
      const path = tab === 'home' ? '/' : tab === 'shop' ? '/shop' : '/profile';
      navigate(path);
    },
    [navigate]
  );

  const openProductDetail = useCallback(
    (itemGroupId: string) => {
      setSelectedVariantIdx(0);
      setSelectedImageIdx(0);
      setPdpQuantity(1);
      navigate(`/product/${encodeURIComponent(itemGroupId)}`);
    },
    [navigate]
  );

  const openCartPage = useCallback(() => {
    if (location.pathname === '/cart') return;
    navigate('/cart');
  }, [location.pathname, navigate]);

  const openCheckoutPage = useCallback(() => {
    navigate('/checkout');
  }, [navigate]);

  const openOrderDetail = useCallback(
    (orderId: string) => {
      navigate(`/order/${encodeURIComponent(orderId)}`);
    },
    [navigate]
  );

  // 7. Cart & Order Actions
  const handleAddToCart = useCallback(
    (
      mappedProduct: MappedProduct,
      variant: ProductVariant,
      quantityToAdd = 1
    ) => {
      const isAvailable =
        mappedProduct.Product_Status.availability?.toLowerCase() === 'in stock';
      if (!isAvailable) {
        showToast('Product is currently out of stock', 'error');
        return;
      }

      const safeQty = Math.max(1, quantityToAdd);
      const unitPrice = variant.sale_price ?? variant.price;
      const cartKey = `${mappedProduct.Product_Information.item_group_id}::${variant.id}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === cartKey);
        if (existing) {
          return prev.map((i) =>
            i.key === cartKey ? { ...i, quantity: i.quantity + safeQty } : i
          );
        }
        return [
          ...prev,
          {
            key: cartKey,
            variantId: variant.id,
            itemGroupId: mappedProduct.Product_Information.item_group_id,
            title: mappedProduct.Product_Information.title,
            brand: mappedProduct.Product_Information.brand,
            color: variant.color,
            size: variant.size,
            unitPrice,
            originalPrice: variant.price,
            image: variant.image_link,
            image_link: variant.image_link,
            quantity: safeQty
          }
        ];
      });

      showToast(
        safeQty > 1
          ? `${safeQty}x ${mappedProduct.Product_Information.title} added to Cart`
          : `${mappedProduct.Product_Information.title} added to Cart`
      );
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeCartItem = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      showToast('Item removed from Cart');
    },
    [showToast]
  );

  const applyVoucherCode = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        showToast('Enter a voucher code first', 'error');
        return;
      }
      const voucher = AVAILABLE_VOUCHERS.find((v) => v.code === normalized);
      if (!voucher) {
        showToast('Invalid voucher code', 'error');
        return;
      }
      if (cartSubtotal < voucher.minSpend) {
        showToast(
          `Minimum spend RM${voucher.minSpend} required for ${voucher.code}`,
          'error'
        );
        return;
      }
      setAppliedVoucherCode(voucher.code);
      setPromoCodeInput(voucher.code);
      showToast(`Voucher ${voucher.code} applied`);
    },
    [cartSubtotal, showToast]
  );

  const toggleWishlist = useCallback(
    (itemGroupId: string, e?: React.MouseEvent<HTMLButtonElement>) => {
      if (e) e.stopPropagation();
      setWishlist((prev) =>
        prev.includes(itemGroupId)
          ? prev.filter((id) => id !== itemGroupId)
          : [...prev, itemGroupId]
      );
    },
    []
  );

  const handlePlaceOrder = useCallback(() => {
    if (cart.length === 0) return;
    if (!shippingForm.fullName.trim() || !shippingForm.address.trim()) {
      showToast('Please enter recipient name and shipping address', 'error');
      return;
    }

    setGlobalLoadingOverlay(true);

    setTimeout(() => {
      const newOrderId = `TRX-${Math.floor(100000 + Math.random() * 900000)}`;
      const selectedMethodMeta =
        PAYMENT_METHODS.find((m) => m.id === paymentMethod) ||
        PAYMENT_METHODS[0];
      const paymentLabel = paymentChannel
        ? `${selectedMethodMeta.title} · ${paymentChannel}`
        : selectedMethodMeta.title;
      const deliveryLabel =
        deliverySpeed === 'express'
          ? 'Express Same-Day Courier'
          : 'Standard Delivery';

      const newOrder: Order = {
        id: newOrderId,
        date: new Date().toLocaleDateString('en-MY', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }),
        status: 'Processing',
        subtotal: cartSubtotal,
        discount: promoDiscount > 0 ? promoDiscount : undefined,
        shipping: shippingFee,
        tax: taxAmount,
        total: cartTotal,
        paymentMethod: paymentLabel,
        deliveryMethod: deliveryLabel,
        orderNote: orderNote.trim() || undefined,
        shippingAddress: `${shippingForm.fullName} (${shippingForm.phone}) — ${shippingForm.address}, ${shippingForm.city}`,
        items: [...cart],
        timeline: [
          { title: 'Order Received', time: 'Just now', done: true },
          { title: 'Payment Verified', time: 'Completed', done: true },
          {
            title: 'Packing at Warehouse',
            time: 'Estimated today',
            done: false
          },
          { title: 'Shipped by Courier', time: 'Estimated tomorrow', done: false }
        ]
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setAppliedVoucherCode(null);
      setPromoCodeInput('');
      setOrderNote('');
      setDeliverySpeed('standard');
      setGlobalLoadingOverlay(false);
      navigate(`/order/${encodeURIComponent(newOrderId)}`, { replace: true });
      showToast('Order placed successfully!');
    }, 650);
  }, [
    cart,
    shippingForm,
    paymentMethod,
    paymentChannel,
    deliverySpeed,
    cartSubtotal,
    promoDiscount,
    shippingFee,
    taxAmount,
    cartTotal,
    orderNote,
    navigate,
    showToast
  ]);

  const handleReorder = useCallback(
    (order: Order) => {
      setCart(order.items.map((item) => ({ ...item })));
      navigate('/cart');
      showToast('Order items added back to Cart');
    },
    [navigate, showToast]
  );

  const value: StoreContextValue = {
    mappedProducts,
    isLoadingProducts,
    fetchError,
    fetchProductsFromAPI,
    shellMode,
    activeTab,
    standalonePage,
    selectedGroupId,
    selectedOrderId,
    handleBack,
    switchMainTab,
    openProductDetail,
    openCartPage,
    openCheckoutPage,
    openOrderDetail,
    selectedVariantIdx,
    setSelectedVariantIdx,
    selectedImageIdx,
    setSelectedImageIdx,
    pdpQuantity,
    setPdpQuantity,
    selectedProduct,
    activeVariant,
    activeModal,
    setActiveModal,
    activeBottomSheet,
    setActiveBottomSheet,
    isDrawerOpen,
    setIsDrawerOpen,
    activeDialog,
    setActiveDialog,
    isPopoverOpen,
    setIsPopoverOpen,
    activeTooltip,
    setActiveTooltip,
    toast,
    showToast,
    globalLoadingOverlay,
    cart,
    setCart,
    orders,
    selectedOrder,
    wishlist,
    recentlyViewed,
    setRecentlyViewed,
    notifications,
    setNotifications,
    unreadNotifCount,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedBrand,
    setSelectedBrand,
    sortBy,
    setSortBy,
    inStockOnly,
    setInStockOnly,
    categories,
    brands,
    filteredProducts,
    recentProducts,
    savedProducts,
    promoCodeInput,
    setPromoCodeInput,
    appliedVoucherCode,
    setAppliedVoucherCode,
    shippingForm,
    setShippingForm,
    deliverySpeed,
    setDeliverySpeed,
    orderNote,
    setOrderNote,
    paymentMethod,
    setPaymentMethod,
    paymentChannel,
    setPaymentChannel,
    cartCount,
    cartSubtotal,
    promoDiscount,
    discountedSubtotal,
    shippingFee,
    taxAmount,
    cartTotal,
    handleAddToCart,
    updateCartQty,
    removeCartItem,
    applyVoucherCode,
    toggleWishlist,
    handlePlaceOrder,
    handleReorder
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
