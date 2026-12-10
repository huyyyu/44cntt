import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppTab } from '../types';
import { UseatifyLogo } from './UseatifyLogo';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const CATEGORIES: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'guest', label: 'Tra cứu chỗ ngồi Homies' },
  { id: 'staff', label: 'Quản trị viên' },
  { id: 'team', label: 'Đội ngũ' },
  { id: 'events', label: 'Sự kiện sắp tới' },
];

export function Navbar({ activeTab, onSelectTab }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (tab: AppTab) => {
    setMobileMenuOpen(false);
    onSelectTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9E7]/95 backdrop-blur-sm border-b border-[#A9D88B]/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4">
        {/* Left Rotating Logo */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          aria-label="Về Trang chủ USEATIFY"
          className="text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07834D] rounded-md py-1 -ml-1 px-1 cursor-pointer"
        >
          <UseatifyLogo compact />
        </button>

        {/* Segmented 5-Item Categories Bar */}
        <nav
          aria-label="Danh mục chính"
          className="hidden lg:inline-flex items-stretch rounded-full overflow-hidden bg-[#07834D] border border-[#07834D] divide-x divide-[#FFF9E7]/25 shadow-xs"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelect(cat.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-4 xl:px-5 py-2 text-[13px] xl:text-[13.5px] tracking-tight whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A9D88B] ${
                  isActive
                    ? 'bg-[#FFF9E7] text-[#31563C] font-bold'
                    : 'text-[#FFF9E7] hover:bg-white/12 font-medium'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>

        {/* Mobile / Tablet Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Đóng danh mục' : 'Mở danh mục'}
          aria-expanded={mobileMenuOpen}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#31563C]/30 bg-[#FFF9E7] text-[#31563C] hover:bg-[#A9D88B]/25 active:scale-95 transition-colors cursor-pointer shrink-0"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="lg:hidden border-t border-[#A9D88B]/60 bg-[#FFF9E7] px-4 py-3 space-y-1.5"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelect(cat.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#07834D] text-[#FFF9E7] font-semibold'
                    : 'text-[#31563C] hover:bg-[#A9D88B]/25 font-medium'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
