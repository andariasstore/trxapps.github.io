import { Bell, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppLogo } from '../common/StorePrimitives';

export function AppHeader() {
  const {
    activeTab,
    isPopoverOpen,
    setIsPopoverOpen,
    setActiveBottomSheet,
    unreadNotifCount,
    openCartPage,
    cartCount
  } = useStore();

  return (
    <header className="shrink-0 z-30 bg-[#F2F2F7]/88 backdrop-blur-xl border-b border-black/[0.06] h-[64px] px-[12px] py-[10px] flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setIsPopoverOpen(!isPopoverOpen)}
          className="w-10 h-10 flex items-center justify-center active:opacity-75 transition-opacity cursor-pointer shrink-0"
          aria-label="iStore Menu"
        >
          <AppLogo className="w-10 h-10" />
        </button>
        <div className="text-left">
          <span className="block text-[17px] font-extrabold text-[#1C1C1E] tracking-tight leading-none">
            iStore
          </span>
          <span className="block text-[10px] font-semibold text-[#8E8E93] mt-0.5">
            {activeTab === 'home'
              ? 'Home'
              : activeTab === 'shop'
              ? 'Catalog'
              : 'Profile'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveBottomSheet('notifications')}
          className="relative w-10 h-10 rounded-full bg-white border border-black/[0.05] flex items-center justify-center text-[#1C1C1E] shadow-2xs active:scale-90 transition-transform cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#FF3B30]" />
          )}
        </button>

        <button
          onClick={openCartPage}
          className="relative w-10 h-10 rounded-full bg-white border border-black/[0.05] flex items-center justify-center text-[#1C1C1E] shadow-2xs active:scale-90 transition-transform cursor-pointer"
          aria-label="Shopping Cart"
        >
          <ShoppingBag className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#007AFF] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
