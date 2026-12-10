import { Mail, MapPin, Phone } from 'lucide-react';
import { AppTab } from '../types';
import { UseatifyLogo } from './UseatifyLogo';

interface FooterProps {
  onSelectTab: (tab: AppTab) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="relative z-10 mt-16 overflow-x-clip">
      {/* Soft Light Green hill + Forest Green organic wave top edge */}
      <div className="relative leading-none">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="w-full h-10 sm:h-14 block"
        >
          {/* Background Light Green soft wave */}
          <path
            d="M0,44 C260,8 520,66 840,36 C1120,10 1300,46 1440,26 L1440,72 L0,72 Z"
            fill="#A9D88B"
            fillOpacity="0.55"
          />
          {/* Foreground Forest Green solid wave */}
          <path
            d="M0,30 C240,62 490,14 820,38 C1100,58 1280,22 1440,36 L1440,72 L0,72 Z"
            fill="#07834D"
          />
        </svg>
      </div>

      {/* Main Forest Green Footer Bar */}
      <div className="bg-[#07834D] text-[#FFF9E7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-6 sm:pt-5 sm:pb-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-3">
            {/* Brand Logo (inverted white/cream) */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A9D88B] rounded"
              >
                <UseatifyLogo compact inverted />
              </button>
            </div>

            {/* University Address (max 2 lines) */}
            <div className="lg:border-l lg:border-[#FFF9E7]/20 lg:pl-3.5 xl:pl-5 flex items-start gap-2 shrink-0">
              <MapPin className="w-4 h-4 text-[#A9D88B] shrink-0 mt-1" />
              <div className="space-y-0.5 leading-snug">
                <p className="font-bold text-[#FFF9E7] text-sm lg:whitespace-nowrap">
                  Trường Đại học Ngoại ngữ - ĐHQGHN
                </p>
                <p className="text-[#FFF9E7]/90 text-sm lg:whitespace-nowrap">
                  Đ/c: Số 2, Phạm Văn Đồng, Cầu Giấy, Hà Nội
                </p>
              </div>
            </div>

            {/* Email (single line, aligned cleanly next to divider) */}
            <div className="lg:border-l lg:border-[#FFF9E7]/20 lg:pl-3.5 xl:pl-5 flex items-center gap-2 shrink-0">
              <Mail className="w-4 h-4 text-[#A9D88B] shrink-0" />
              <a
                href="mailto:tranhoak51pbc@gmail.com"
                className="text-[#FFF9E7]/95 hover:text-white hover:underline underline-offset-4 whitespace-nowrap text-sm font-medium"
              >
                Email: tranhoak51pbc@gmail.com
              </a>
            </div>

            {/* Phone */}
            <div className="lg:border-l lg:border-[#FFF9E7]/20 lg:pl-3.5 xl:pl-5 flex items-center gap-2 shrink-0">
              <Phone className="w-4 h-4 text-[#A9D88B] shrink-0" />
              <a
                href="tel:0389186817"
                className="tabular-nums text-[#FFF9E7]/95 hover:text-white hover:underline underline-offset-4 whitespace-nowrap text-sm font-medium"
              >
                SĐT: 0389186817
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
