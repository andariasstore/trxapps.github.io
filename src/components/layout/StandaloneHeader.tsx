import { ChevronLeft, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function StandaloneHeader() {
  const {
    standalonePage,
    selectedProduct,
    handleBack,
    openCartPage,
    cartCount
  } = useStore();

  const getStandaloneHeaderTitle = () => {
    switch (standalonePage) {
      case 'productDetail':
        return selectedProduct?.Product_Information.brand || 'Product Details';
      case 'cart':
        return 'Cart';
      case 'checkout':
        return 'Checkout';
      case 'orderDetail':
        return 'Order Details';
      default:
        return '';
    }
  };

  return (
    <header className="shrink-0 z-30 bg-[#F2F2F7]/88 backdrop-blur-xl border-b border-black/[0.06] h-[64px] px-[12px] py-[10px] flex items-center justify-between">
      <button
        onClick={handleBack}
        className="w-10 h-10 rounded-full bg-white border border-black/[0.05] flex items-center justify-center text-[#1C1C1E] shadow-2xs active:scale-90 transition-transform cursor-pointer shrink-0"
        aria-label="Back"
      >
        <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
      </button>

      <h2 className="text-[16px] font-bold text-[#1C1C1E] tracking-tight truncate max-w-[52%]">
        {getStandaloneHeaderTitle()}
      </h2>

      <button
        onClick={openCartPage}
        className="relative w-10 h-10 rounded-full bg-white border border-black/[0.05] flex items-center justify-center text-[#1C1C1E] shadow-2xs active:scale-90 transition-transform cursor-pointer shrink-0"
        aria-label="Cart"
      >
        <ShoppingBag className="w-4 h-4" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#007AFF] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
            {cartCount}
          </span>
        )}
      </button>
    </header>
  );
}
