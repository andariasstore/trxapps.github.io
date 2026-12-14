import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  Menu,
  RotateCcw,
  X
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppLogo } from '../common/StorePrimitives';
import { BottomSheetContent } from './BottomSheetContent';

export function StoreOverlays() {
  const {
    toast,
    activeTooltip,
    setActiveTooltip,
    isPopoverOpen,
    setIsPopoverOpen,
    setIsDrawerOpen,
    isDrawerOpen,
    fetchProductsFromAPI,
    setActiveModal,
    activeModal,
    switchMainTab,
    openCartPage,
    activeBottomSheet,
    setActiveBottomSheet,
    activeDialog,
    setActiveDialog,
    globalLoadingOverlay
  } = useStore();

  return (
    <>
      {/* 1. TOAST */}
      {toast && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[70] pointer-events-none">
          <div className="flex items-center gap-2 bg-[#1C1C1E]/95 text-white backdrop-blur-xl px-4 py-2.5 rounded-full shadow-lg border border-white/10 whitespace-nowrap">
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#FF3B30] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
            )}
            <span className="text-[13px] font-semibold tracking-tight">
              {toast.message}
            </span>
          </div>
        </div>
      )}

      {/* 2. TOOLTIP */}
      {activeTooltip && (
        <div
          onClick={() => setActiveTooltip(null)}
          className="absolute top-28 left-1/2 -translate-x-1/2 z-[65] max-w-[85%] bg-[#1C1C1E] text-white text-[12px] font-medium px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 text-[#5AC8FA] shrink-0" />
          <span>{activeTooltip}</span>
        </div>
      )}

      {/* 3. POPOVER (Quick Store Menu in Header) */}
      {isPopoverOpen && (
        <div
          onClick={() => setIsPopoverOpen(false)}
          className="absolute inset-0 z-[55]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-14 left-4 w-56 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-black/[0.08] overflow-hidden divide-y divide-[#E5E5EA]/70"
          >
            <button
              onClick={() => {
                setIsPopoverOpen(false);
                setIsDrawerOpen(true);
              }}
              className="w-full px-4 py-3 text-left text-[14px] font-medium text-[#1C1C1E] flex items-center justify-between active:bg-[#F2F2F7] cursor-pointer"
            >
              <span>Open Navigation Drawer</span>
              <Menu className="w-4 h-4 text-[#8E8E93]" />
            </button>
            <button
              onClick={() => {
                setIsPopoverOpen(false);
                fetchProductsFromAPI();
              }}
              className="w-full px-4 py-3 text-left text-[14px] font-medium text-[#1C1C1E] flex items-center justify-between active:bg-[#F2F2F7] cursor-pointer"
            >
              <span>Sync Catalog</span>
              <RotateCcw className="w-4 h-4 text-[#007AFF]" />
            </button>
            <button
              onClick={() => {
                setIsPopoverOpen(false);
                setActiveModal({
                  title: 'iStore Mobile Storefront',
                  subtitle: 'Real-Time Catalog Architecture',
                  content:
                    'This mobile-first storefront displays live products directly from the server with variant selection, shopping cart, and order tracking.'
                });
              }}
              className="w-full px-4 py-3 text-left text-[14px] font-medium text-[#1C1C1E] flex items-center justify-between active:bg-[#F2F2F7] cursor-pointer"
            >
              <span>About App</span>
              <Info className="w-4 h-4 text-[#8E8E93]" />
            </button>
          </div>
        </div>
      )}

      {/* 4. DRAWER (Slide-over Navigation Drawer) */}
      {isDrawerOpen && (
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="absolute inset-0 z-[60] bg-black/35 backdrop-blur-[2px] flex"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[78%] max-w-[320px] h-full bg-[#F2F2F7] shadow-2xl flex flex-col justify-between p-5"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AppLogo className="w-8 h-8" />
                  <span className="text-[17px] font-bold text-[#1C1C1E]">
                    iStore Menu
                  </span>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E5E5EA] flex items-center justify-center text-[#1C1C1E] cursor-pointer"
                  aria-label="Close Menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white rounded-2xl overflow-hidden divide-y divide-[#E5E5EA]/70 border border-black/[0.04]">
                {[
                  { label: 'Home', action: () => switchMainTab('home') },
                  {
                    label: 'Products',
                    action: () => switchMainTab('shop')
                  },
                  { label: 'Shopping Cart', action: () => openCartPage() },
                  {
                    label: 'Account & Orders',
                    action: () => switchMainTab('profile')
                  }
                ].map((nav) => (
                  <button
                    key={nav.label}
                    onClick={() => {
                      setIsDrawerOpen(false);
                      nav.action();
                    }}
                    className="w-full px-4 py-3.5 text-left text-[15px] font-semibold text-[#1C1C1E] flex items-center justify-between active:bg-[#F2F2F7] cursor-pointer"
                  >
                    <span>{nav.label}</span>
                    <ChevronRight className="w-4 h-4 text-[#C7C7CC]" />
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[12px] text-[#8E8E93]">
              Live catalog synced
            </div>
          </div>
        </div>
      )}

      {/* 5. BOTTOM SHEET */}
      {activeBottomSheet && (
        <div
          onClick={() => setActiveBottomSheet(null)}
          className="absolute inset-0 z-[60] bg-black/35 backdrop-blur-[2px] flex items-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-[#F2F2F7] rounded-t-[28px] p-5 pb-8 shadow-2xl space-y-4 max-h-[80%] overflow-y-auto ios-scroll-area"
          >
            <div className="w-10 h-1.5 rounded-full bg-[#C7C7CC] mx-auto -mt-1 mb-2" />
            <BottomSheetContent />
          </div>
        </div>
      )}

      {/* 6. MODAL (Center Card Modal) */}
      {activeModal && (
        <div
          onClick={() => setActiveModal(null)}
          className="absolute inset-0 z-[62] bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] bg-white rounded-[26px] p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[#007AFF]">
                  {activeModal.subtitle}
                </p>
                <h3 className="text-[18px] font-bold text-[#1C1C1E]">
                  {activeModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#F2F2F7] flex items-center justify-center text-[#1C1C1E] cursor-pointer"
                aria-label="Close Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[14px] text-[#3A3A3C] leading-relaxed">
              {activeModal.content}
            </p>
            <button
              onClick={() => setActiveModal(null)}
              className="w-full py-3 rounded-full bg-[#1C1C1E] text-white text-[14px] font-bold mt-2 cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* 7. DIALOG (iOS Alert Confirmation Dialog) */}
      {activeDialog && (
        <div
          onClick={() => setActiveDialog(null)}
          className="absolute inset-0 z-[65] bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] bg-white/95 backdrop-blur-xl rounded-[22px] overflow-hidden shadow-2xl text-center"
          >
            <div className="p-5 space-y-1.5">
              <h3 className="text-[17px] font-bold text-[#1C1C1E]">
                {activeDialog.title}
              </h3>
              <p className="text-[13px] text-[#3A3A3C] leading-snug">
                {activeDialog.message}
              </p>
            </div>
            <div className="grid grid-cols-2 border-t border-[#E5E5EA]">
              <button
                onClick={() => setActiveDialog(null)}
                className="py-3 text-[15px] font-medium text-[#007AFF] border-r border-[#E5E5EA] active:bg-[#F2F2F7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const fn = activeDialog.onConfirm;
                  setActiveDialog(null);
                  if (fn) fn();
                }}
                className={`py-3 text-[15px] font-bold active:bg-[#F2F2F7] cursor-pointer ${
                  activeDialog.destructive
                    ? 'text-[#FF3B30]'
                    : 'text-[#007AFF]'
                }`}
              >
                {activeDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. LOADING OVERLAY */}
      {globalLoadingOverlay && (
        <div className="absolute inset-0 z-[80] bg-black/35 backdrop-blur-xs flex items-center justify-center">
          <div className="bg-white/95 backdrop-blur-xl px-6 py-5 rounded-3xl shadow-xl flex flex-col items-center gap-2.5">
            <Loader2 className="w-8 h-8 text-[#007AFF] animate-spin" />
            <span className="text-[14px] font-semibold text-[#1C1C1E]">
              Processing Transaction...
            </span>
          </div>
        </div>
      )}
    </>
  );
}
