import { ArrowRight, Link2 } from 'lucide-react';
import {
  getOccupancyLevel,
  getOccupancyMeta,
  getOccupancyRate,
} from '../hooks/useUseatifyStore';
import { AppTab, HomiesFacility } from '../types';
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from '../utils/youtube';
import { ScrollReveal } from './ScrollReveal';

interface HomeViewProps {
  facilities: HomiesFacility[];
  introVideoUrl: string | null;
  onNavigate: (tab: AppTab) => void;
  onNavigateToVideoManager: () => void;
}

export function BackgroundWavyPinTrail() {
  return (
    <div
      aria-hidden="true"
      className="fixed bottom-16 sm:bottom-20 left-[calc(50%-28px)] right-0 z-0 pointer-events-none select-none overflow-hidden opacity-55"
    >
      <svg
        viewBox="0 0 720 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMinYMid slice"
        className="w-full h-24 sm:h-32 block"
      >
        {/* Undulating up-and-down dashed path from right edge stopping at center pin */}
        <path
          d="M740 84 Q 655 32, 570 84 T 400 84 T 230 84 T 48 84"
          stroke="#A9D88B"
          strokeWidth="3.5"
          strokeDasharray="9 9"
          strokeLinecap="round"
        />
        {/* Light Green map pin stopping at center of screen */}
        <path
          d="M36 26 C21 26 10 38 10 53 C10 68 30 82 36 88 C42 82 62 68 62 53 C62 38 51 26 36 26 Z"
          fill="#A9D88B"
        />
        <circle cx="36" cy="52" r="8.5" fill="#FFF9E7" />
      </svg>
    </div>
  );
}

export function BackgroundStudyChair() {
  return (
    <div
      aria-hidden="true"
      className="fixed top-24 sm:top-28 right-2 sm:right-6 md:right-10 z-0 pointer-events-none select-none opacity-[0.22] blur-[0.8px]"
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Subtle decorative star */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="w-5 h-5 text-[#A9D88B] absolute -top-2 -left-1"
        >
          <path
            d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
            fill="#FFF9E7"
            stroke="#07834D"
            strokeWidth="1.5"
          />
        </svg>

        {/* Rotating USEATIFY pin + chair emblem in ambient background */}
        <svg
          viewBox="0 0 112 126"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="animate-chair-spin w-28 sm:w-36 md:w-44 h-auto"
        >
          <path
            d="M34 97 C17 100 9 106 12 113 C16 121 36 124 58 122 C82 120 100 113 99 105 C98 99 88 95 75 94"
            stroke="#07834D"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M56 6 C30 6 12 25 12 50 C12 76 42 98 54 109 C55.2 110.1 56.8 110.1 58 109 C70 98 100 76 100 50 C100 25 82 6 56 6 Z"
            fill="#07834D"
          />
          <g
            stroke="#FFF9E7"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M35 55 L34 32 C34 22 42 17 51 20 C58 22 61 29 61 38 L61 52" />
            <path d="M42 53 L42 35 C42 29 46 27 50 28 C53 29 54 33 54 38 L54 51" />
            <path d="M35 55 L58 49 L80 57 L57 65 Z" fill="#07834D" />
            <path d="M35 55 L35 61 L57 70 L80 62 L80 57" />
            <path d="M38 62 L38 78 L44 80 L44 65" />
            <path d="M55 69 L55 86 L61 84 L61 68" />
            <path d="M74 64 L74 79 L79 77 L79 62" />
            <path d="M51 67 L51 74" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function BenefitIllustration({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 68 56" fill="none" aria-hidden="true" className="w-16 h-14 mx-auto">
        <rect x="8" y="30" width="9" height="18" rx="3" fill="#A9D88B" />
        <rect x="20" y="21" width="9" height="27" rx="3" fill="#07834D" fillOpacity="0.65" />
        <rect x="32" y="13" width="9" height="35" rx="3" fill="#07834D" />
        <circle cx="46" cy="36" r="12" fill="#FFF9E7" stroke="#31563C" strokeWidth="2.4" />
        <path
          d="M46 30 V36 L50 38"
          stroke="#31563C"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 68 56" fill="none" aria-hidden="true" className="w-16 h-14 mx-auto">
        <ellipse
          cx="34"
          cy="45"
          rx="18"
          ry="5.5"
          stroke="#A9D88B"
          strokeWidth="2.4"
          strokeDasharray="5 4"
        />
        <path
          d="M34 8 C24.5 8 18 15 18 24 C18 33.5 30 42 34 45 C38 42 50 33.5 50 24 C50 15 43.5 8 34 8 Z"
          fill="#07834D"
          stroke="#31563C"
          strokeWidth="2.2"
        />
        <circle cx="34" cy="23.5" r="6" fill="#FFF9E7" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 74 56" fill="none" aria-hidden="true" className="w-16 h-14 mx-auto">
        <circle cx="17" cy="22" r="6" fill="#A9D88B" />
        <path d="M7 44 C7 36 11 32 17 32 C23 32 27 36 27 44" fill="#A9D88B" />
        <circle cx="57" cy="22" r="6" fill="#A9D88B" />
        <path d="M47 44 C47 36 51 32 57 32 C63 32 67 36 67 44" fill="#A9D88B" />
        <circle cx="37" cy="18" r="7.5" fill="#07834D" />
        <path d="M23 46 C23 36.5 29 31 37 31 C45 31 51 36.5 51 46" fill="#07834D" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 68 56" fill="none" aria-hidden="true" className="w-16 h-14 mx-auto">
      <rect x="13" y="10" width="42" height="31" rx="8" fill="#A9D88B" fillOpacity="0.45" />
      <path
        d="M11 16 C11 11.6 14.6 8 19 8 H49 C53.4 8 57 11.6 57 16 V33 C57 37.4 53.4 41 49 41 H29 L19 48 V41 C14.6 41 11 37.4 11 33 V16 Z"
        fill="#FFF9E7"
        stroke="#31563C"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M34 15.5 L36.6 21.4 L43 22 L38.1 26.2 L39.6 32.5 L34 29.1 L28.4 32.5 L29.9 26.2 L25 22 L31.4 21.4 Z"
        fill="#F2C94C"
        stroke="#31563C"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const BENEFITS = [
  {
    title: 'Tra cứu, so sánh và cập nhật chỗ ngồi',
    description:
      'Theo dõi và đồng bộ tổng số chỗ, số chỗ đang sử dụng, số chỗ còn trống và mức độ đông đúc tại 4 cơ sở Homies theo thời điểm cập nhật gần nhất.',
  },
  {
    title: 'Chủ động lựa chọn – Tiết kiệm thời gian',
    description:
      'Lựa chọn cơ sở Homies phù hợp trước khi di chuyển, hạn chế tình trạng đến cơ sở đã hết chỗ và phải tiếp tục tìm kiếm địa điểm khác.',
  },
  {
    title: 'Cải thiện trải nghiệm sử dụng không gian học tập cộng đồng',
    description:
      'Chủ động so sánh mức độ đông đúc giữa các cơ sở để lựa chọn địa điểm phù hợp, góp phần phân bổ lượng sinh viên đồng đều và hạn chế quá tải.',
  },
  {
    title: 'Đánh giá và góp ý',
    description:
      'Đóng góp ý kiến ẩn danh về cơ sở vật chất và tình trạng Homies bằng cách đánh giá 5 sao kèm ảnh thực tế.',
  },
];

export function HomeView({
  facilities,
  introVideoUrl,
  onNavigate,
  onNavigateToVideoManager,
}: HomeViewProps) {
  const totalCapacity = facilities.reduce((sum, f) => sum + f.capacity, 0);
  const totalOccupied = facilities.reduce((sum, f) => sum + f.occupied, 0);
  const totalAvailable = totalCapacity - totalOccupied;
  const youtubeVideoId = extractYouTubeVideoId(introVideoUrl);

  return (
    <div className="relative overflow-x-clip space-y-12 sm:space-y-16 pointer-events-none">
      {/* Decorative soft Light Green hill shapes in Hero background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-24 w-[360px] h-[300px] rounded-full bg-[#A9D88B]/30 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-44 -left-24 w-[280px] h-[220px] rounded-full bg-[#A9D88B]/35 blur-2xl"
      />

      {/* Hero Section matching Image 1 */}
      <section className="relative pt-8 sm:pt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8 pointer-events-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: 16:9 User Video Frame with Light Green border & accent bursts */}
            <div className="lg:col-span-6 relative">
              {/* 3 playful accent bursts at top-left outside video frame */}
              <svg
                viewBox="0 0 36 44"
                fill="none"
                aria-hidden="true"
                className="hidden sm:block w-8 h-10 absolute -left-8 -top-3 text-[#07834D]"
              >
                <path
                  d="M28 6 L14 4 M24 19 L6 18 M28 33 L15 39"
                  stroke="#07834D"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>

              <div className="bg-[#FFFDF5] border-[3px] border-[#A9D88B] rounded-2xl overflow-hidden shadow-xs">
                <div className="aspect-video bg-black relative overflow-hidden">
                  {youtubeVideoId ? (
                    <iframe
                      key={youtubeVideoId}
                      src={getYouTubeEmbedUrl(youtubeVideoId)}
                      title="Video giới thiệu USEATIFY"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : introVideoUrl ? (
                    <video
                      key={introVideoUrl}
                      src={introVideoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(e) => {
                        const vid = e.currentTarget;
                        if (vid.currentTime === 0 && vid.duration > 0.1) {
                          vid.currentTime = 0.05;
                        }
                      }}
                      className="w-full h-full object-contain bg-black"
                    >
                      Trình duyệt của bạn không hỗ trợ phát video trực tiếp.
                    </video>
                  ) : (
                    <div
                      aria-label="Khung video giới thiệu chưa có nội dung"
                      className="w-full h-full bg-black"
                    />
                  )}
                </div>

                {!introVideoUrl && (
                  <div className="px-4 py-2.5 bg-[#FFF9E7] border-t border-[#A9D88B]/50 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs sm:text-[13px] text-[#31563C]/80">
                      Chưa có video giới thiệu. Quản trị viên có thể dán link YouTube tại mục Quản
                      lý nội dung.
                    </p>
                    <button
                      type="button"
                      onClick={onNavigateToVideoManager}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07834D] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Dán link YouTube</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Headline + CTA */}
            <div className="lg:col-span-6">
              <div className="space-y-4 text-center lg:text-left">
                <div className="inline-block">
                  <p className="text-lg sm:text-xl font-bold italic text-[#07834D]">
                    Tìm chỗ học phù hợp,
                  </p>
                  <svg
                    viewBox="0 0 210 10"
                    fill="none"
                    aria-hidden="true"
                    className="w-48 h-2.5 mt-0.5 mx-auto lg:mx-0"
                  >
                    <path
                      d="M3 7 C60 2 145 2 207 6"
                      stroke="#A9D88B"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <h1 className="text-[32px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#31563C] leading-[1.14] text-balance">
                  bắt đầu chỉ với một chạm!
                </h1>

                <p className="text-sm sm:text-[15.5px] text-[#31563C]/85 leading-relaxed max-w-lg mx-auto lg:mx-0">
                  Giúp sinh viên ULIS xem tình trạng bàn tự học và đánh giá tình trạng tại các
                  Homies
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('guest')}
                    className="inline-flex items-center justify-center gap-2.5 pl-6 pr-3.5 py-2.5 text-sm sm:text-[15px] font-bold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-95 rounded-full transition-[background-color,transform] duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#07834D]"
                  >
                    <span>Khám phá Homies</span>
                    <span className="w-6 h-6 rounded-full bg-[#31563C] text-[#FFF9E7] inline-flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Seat Availability Overview Strip */}
          <ScrollReveal delayMs={40}>
            <div className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#A9D88B]/40">
                <div>
                  <p className="text-xs sm:text-sm text-[#31563C]/75">
                    Tình trạng chỗ ngồi hiện tại tại 4 cơ sở Homies
                  </p>
                  <p className="mt-0.5 text-base sm:text-lg font-bold text-[#31563C] tabular-nums">
                    Đang còn{' '}
                    <span className="text-[#07834D]">{totalAvailable} chỗ trống</span> trên tổng số{' '}
                    {totalCapacity} chỗ ngồi
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('guest')}
                  className="text-sm font-semibold text-[#07834D] hover:underline underline-offset-4 self-start sm:self-center cursor-pointer"
                >
                  Xem chi tiết từng cơ sở →
                </button>
              </div>

              <div className="pt-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {facilities.map((facility) => {
                  const available = facility.capacity - facility.occupied;
                  const level = getOccupancyLevel(facility.occupied, facility.capacity);
                  const meta = getOccupancyMeta(level);
                  const rate = getOccupancyRate(facility.occupied, facility.capacity);

                  return (
                    <button
                      key={facility.id}
                      type="button"
                      onClick={() => onNavigate('guest')}
                      className="text-left group rounded-xl p-2.5 -m-1 hover:bg-[#A9D88B]/15 transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-[#31563C] group-hover:text-[#07834D] truncate">
                          {facility.name}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full bg-[#A9D88B]/30 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${meta.barColor}`}
                          style={{ transform: `scaleX(${rate / 100})` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs sm:text-[13px] tabular-nums">
                        <span className="font-bold text-[#31563C]">
                          Trống {available}/{facility.capacity}
                        </span>
                        <span className={`font-semibold ${meta.textColor}`}>{meta.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Benefits Section matching Image 1: flanked divider heading + 4 friendly cream cards */}
      <section id="features-section" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 pointer-events-auto">
        <ScrollReveal>
          <div className="flex items-center justify-center gap-4 sm:gap-6 mb-8">
            <span
              aria-hidden="true"
              className="hidden sm:block h-[2px] w-14 md:w-20 bg-[#07834D] rounded-full"
            />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#31563C] text-center">
              Vì sao sinh viên ULIS nên sử dụng USEATIFY?
            </h2>
            <span
              aria-hidden="true"
              className="hidden sm:block h-[2px] w-14 md:w-20 bg-[#07834D] rounded-full"
            />
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map((item, idx) => (
            <ScrollReveal key={item.title} delayMs={idx * 80}>
              <article className="group h-full bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 flex flex-col text-center transition-all duration-200 ease-out hover:-translate-y-1.5 hover:bg-[#07834D] hover:border-[#07834D] hover:shadow-[0_12px_28px_rgba(7,131,77,0.22)]">
                <div className="mb-4 w-20 h-16 mx-auto rounded-2xl flex items-center justify-center transition-colors duration-200 group-hover:bg-[#FFF9E7]">
                  <BenefitIllustration index={idx} />
                </div>
                <h3 className="text-[15.5px] font-bold text-[#31563C] group-hover:text-[#FFF9E7] leading-snug transition-colors duration-200">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] text-[#31563C]/85 group-hover:text-[#FFF9E7]/90 leading-relaxed transition-colors duration-200">
                  {item.description}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('guest')}
            className="inline-flex items-center gap-2.5 pl-6 pr-3 py-2 text-sm font-bold text-[#31563C] bg-[#FFF9E7] border-[1.5px] border-[#31563C] hover:bg-[#07834D] hover:border-[#07834D] hover:text-[#FFF9E7] active:scale-95 rounded-full transition-colors cursor-pointer group"
          >
            <span>Tìm hiểu thêm</span>
            <span className="w-6 h-6 rounded-full bg-[#07834D] group-hover:bg-[#FFF9E7] text-[#FFF9E7] group-hover:text-[#07834D] inline-flex items-center justify-center transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
