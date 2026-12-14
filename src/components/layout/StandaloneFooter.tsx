import { HelpCircle, RotateCcw, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PriceText } from '../common/StorePrimitives';

export function StandaloneFooter() {
  const {
    standalonePage,
    cart,
    selectedProduct,
    activeVariant,
    pdpQuantity,
    handleAddToCart,
    openCheckoutPage,
    cartSubtotal,
    handlePlaceOrder,
    cartTotal,
    selectedOrder,
    setActiveModal,
    handleReorder
  } = useStore();

  if (standalonePage === 'cart' && cart.length === 0) {
    return null;
  }

  return (
    <footer className="shrink-0 bg-white/90 backdrop-blur-xl border-t border-black/[0.08] h-[68px] px-4 flex items-center z-30">
      {standalonePage === 'productDetail' &&
        selectedProduct &&
        activeVariant && (
          <button
            onClick={() =>
              handleAddToCart(selectedProduct, activeVariant, pdpQuantity)
            }
            disabled={
              selectedProduct.Product_Status.availability?.toLowerCase() !==
              'in stock'
            }
            className="w-full h-[46px] px-6 rounded-full bg-[#007AFF] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(0,122,255,0.32)] active:scale-[0.98] transition-transform disabled:bg-[#E5E5EA] disabled:text-[#8E8E93] disabled:shadow-none cursor-pointer tabular-nums"
          >
            <ShoppingBag className="w-4 h-4 stroke-[2.3]" />
            <span>
              Add {pdpQuantity > 1 ? `${pdpQuantity} ` : ''}to Cart ·{' '}
              <PriceText
                amount={
                  (activeVariant.sale_price ?? activeVariant.price) *
                  pdpQuantity
                }
              />
            </span>
          </button>
        )}

      {standalonePage === 'cart' && cart.length > 0 && (
        <button
          onClick={openCheckoutPage}
          className="w-full h-[46px] px-6 rounded-full bg-[#007AFF] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(0,122,255,0.32)] active:scale-[0.98] transition-transform cursor-pointer tabular-nums"
        >
          <span>
            Proceed to Checkout ·{' '}
            <PriceText amount={cartSubtotal} decimals={2} />
          </span>
        </button>
      )}

      {standalonePage === 'checkout' && (
        <button
          onClick={handlePlaceOrder}
          disabled={cart.length === 0}
          className="w-full h-[46px] px-6 rounded-full bg-[#1C1C1E] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(0,0,0,0.2)] active:scale-[0.98] transition-transform disabled:opacity-50 cursor-pointer tabular-nums"
        >
          <span>
            Pay Now · <PriceText amount={cartTotal} decimals={2} />
          </span>
        </button>
      )}

      {standalonePage === 'orderDetail' && selectedOrder && (
        <div className="w-full flex items-center gap-2.5">
          <button
            onClick={() =>
              setActiveModal({
                title: 'Order Help',
                subtitle: selectedOrder.id,
                content:
                  'Our customer support team is ready to assist with shipment tracking or returns for this order.'
              })
            }
            className="flex-1 h-[46px] px-4 rounded-full bg-[#E5E5EA] text-[#1C1C1E] text-[15px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Help</span>
          </button>
          <button
            onClick={() => handleReorder(selectedOrder)}
            className="flex-[1.5] h-[46px] px-5 rounded-full bg-[#007AFF] text-white text-[15px] font-bold flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(0,122,255,0.3)] active:scale-[0.98] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.3]" />
            <span>Reorder</span>
          </button>
        </div>
      )}
    </footer>
  );
}
