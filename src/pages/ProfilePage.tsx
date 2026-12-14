import {
  ChevronRight,
  Heart,
  Layers,
  MapPin,
  Pencil,
  RotateCcw,
  Tag,
  Wallet
} from 'lucide-react';
import { PriceText } from '../components/common/StorePrimitives';
import { AVAILABLE_VOUCHERS, PAYMENT_METHODS } from '../constants/storeData';
import { useStore } from '../context/StoreContext';

export function ProfilePage() {
  const {
    shippingForm,
    wishlist,
    orders,
    savedProducts,
    setActiveBottomSheet,
    openOrderDetail,
    paymentMethod,
    setActiveModal,
    mappedProducts,
    setActiveDialog,
    fetchProductsFromAPI,
    showToast
  } = useStore();

  return (
    <div className="px-4 pt-3 pb-6 space-y-6">
      {/* Member Profile Card */}
      <div className="bg-white rounded-[24px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-black/[0.04] flex items-center gap-3.5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#5AC8FA] flex items-center justify-center text-white text-[22px] font-bold shrink-0">
          AR
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="text-[18px] font-bold text-[#1C1C1E] truncate">
              {shippingForm.fullName}
            </h2>
            <span className="text-[11px] font-semibold text-[#007AFF]">
              · Member
            </span>
          </div>
          <p className="text-[13px] text-[#8E8E93] truncate">
            alex.rivera@icloud.com
          </p>
          <p className="text-[12px] text-[#34C759] font-medium mt-0.5 tabular-nums">
            {wishlist.length} Saved · {orders.length} Orders
          </p>
        </div>
      </div>

      {/* Quick Actions: Saved Items & Vouchers */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveBottomSheet('savedItems')}
          className="bg-white rounded-[20px] p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.03)] border border-black/[0.04] flex items-center gap-3 text-left active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[#1C1C1E] truncate">
              Saved Items
            </p>
            <p className="text-[12px] text-[#8E8E93] tabular-nums">
              {savedProducts.length} products
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveBottomSheet('vouchers')}
          className="bg-white rounded-[20px] p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.03)] border border-black/[0.04] flex items-center gap-3 text-left active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FF9500]/12 text-[#FF9500] flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[#1C1C1E] truncate">
              Vouchers
            </p>
            <p className="text-[12px] text-[#8E8E93] tabular-nums">
              {AVAILABLE_VOUCHERS.length} available
            </p>
          </div>
        </button>
      </div>

      {/* Order History -> Navigates to Standalone OrderDetail */}
      <div>
        <h3 className="text-[13px] font-semibold text-[#8E8E93] px-1 mb-2 tabular-nums">
          Order History ({orders.length})
        </h3>
        {orders.length === 0 ? (
          <div className="bg-white rounded-[22px] p-6 text-center border border-black/[0.04] space-y-2">
            <p className="text-[14px] font-semibold text-[#1C1C1E]">
              No order history yet
            </p>
            <p className="text-[12px] text-[#8E8E93]">
              Checkout products from the catalog to view your order details here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-[22px] overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-black/[0.04] divide-y divide-[#E5E5EA]/70">
            {orders.map((ord) => (
              <button
                key={ord.id}
                onClick={() => openOrderDetail(ord.id)}
                className="w-full text-left p-4 flex items-center justify-between active:bg-[#F2F2F7] transition-colors cursor-pointer"
              >
                <div className="space-y-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2 text-[14px]">
                    <span className="font-bold text-[#1C1C1E] tabular-nums">
                      {ord.id}
                    </span>
                    <span className="text-[#C7C7CC]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[12px] font-semibold text-[#007AFF]">
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#3A3A3C] truncate">
                    {ord.items.map((i) => i.title).join(', ')}
                  </p>
                  <p className="text-[12px] text-[#8E8E93] tabular-nums">
                    {ord.date} · <PriceText amount={ord.total} decimals={2} />
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#C7C7CC] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Settings & Schema Mapping Inspection */}
      <div>
        <h3 className="text-[13px] font-semibold text-[#8E8E93] px-1 mb-2">
          Settings & System
        </h3>
        <div className="bg-white rounded-[22px] overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-black/[0.04] divide-y divide-[#E5E5EA]/70">
          <button
            type="button"
            onClick={() => setActiveBottomSheet('editAddress')}
            className="w-full p-3.5 flex items-center gap-3 text-left active:bg-[#F2F2F7] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#007AFF] text-white flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-medium text-[#1C1C1E]">
                Shipping Address
              </p>
              <p className="text-[12px] text-[#8E8E93] truncate">
                {shippingForm.address}, {shippingForm.city}
              </p>
            </div>
            <Pencil className="w-4 h-4 text-[#C7C7CC] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActiveBottomSheet('paymentMethods')}
            className="w-full p-3.5 flex items-center gap-3 text-left active:bg-[#F2F2F7] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FF9500] text-white flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-medium text-[#1C1C1E]">
                Payment Preferences
              </p>
              <p className="text-[12px] text-[#8E8E93] truncate">
                {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.title}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#C7C7CC] shrink-0" />
          </button>

          <button
            onClick={() =>
              setActiveModal({
                title: 'Active Product Mapping Schema',
                subtitle: 'Validated API Object Structure',
                content: `Total ${mappedProducts.length} product groups successfully mapped to Product_Information, Product_Status, Product_Link, Product_Labels, and Variants[].`
              })
            }
            className="w-full p-3.5 flex items-center gap-3 text-left active:bg-[#F2F2F7] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#34C759] text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-medium text-[#1C1C1E]">
                Inspect API Data Mapping
              </p>
              <p className="text-[12px] text-[#8E8E93]">
                View product JSON mapping status
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#C7C7CC]" />
          </button>

          <button
            onClick={() =>
              setActiveDialog({
                title: 'Re-sync Catalog?',
                message:
                  'The app will fetch the latest product list from the server.',
                confirmLabel: 'Sync Now',
                destructive: false,
                onConfirm: () => {
                  fetchProductsFromAPI();
                  showToast('Catalog updated from server');
                }
              })
            }
            className="w-full p-3.5 flex items-center gap-3 text-left active:bg-[#F2F2F7] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#5856D6] text-white flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-medium text-[#1C1C1E]">
                Refresh Product Endpoint
              </p>
              <p className="text-[12px] text-[#8E8E93]">
                trx-products Edge Function
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#C7C7CC]" />
          </button>
        </div>
      </div>
    </div>
  );
}
