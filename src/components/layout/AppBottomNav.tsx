import { NavLink } from 'react-router-dom';
import { Home, Search, User } from 'lucide-react';

const NAV_TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/shop', label: 'Shop', icon: Search },
  { to: '/profile', label: 'Profile', icon: User }
];

export function AppBottomNav() {
  return (
    <nav className="shrink-0 bg-white/90 backdrop-blur-xl border-t border-black/[0.08] h-[68px] px-6 flex items-center z-30">
      <div className="w-full flex items-center justify-around">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className="flex flex-col items-center justify-center gap-0.5 min-w-[68px] py-1 active:opacity-70 cursor-pointer"
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-6 h-6 ${
                      isActive
                        ? 'text-[#007AFF] stroke-[2.3]'
                        : 'text-[#8E8E93] stroke-[1.9]'
                    }`}
                  />
                  <span
                    className={`text-[10px] font-semibold ${
                      isActive ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                    }`}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
