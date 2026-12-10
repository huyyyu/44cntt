interface UseatifyLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

const WORDMARK_IMAGE_URL = '/assets/useatify-wordmark.png';

export function UseatifyLogo({
  compact = false,
  inverted = false,
  className = '',
}: UseatifyLogoProps) {
  const mainColor = inverted ? '#FFF9E7' : '#07834D';
  const chairStroke = inverted ? '#07834D' : '#FFFFFF';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Rotating vector map-pin + isometric chair emblem synced with Forest Green (#07834D) */}
      <svg
        viewBox="0 0 112 126"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`animate-chair-spin shrink-0 ${compact ? 'h-9 w-auto' : 'h-11 w-auto'}`}
      >
        <path
          d="M34 97 C17 100 9 106 12 113 C16 121 36 124 58 122 C82 120 100 113 99 105 C98 99 88 95 75 94"
          stroke={mainColor}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M56 6 C30 6 12 25 12 50 C12 76 42 98 54 109 C55.2 110.1 56.8 110.1 58 109 C70 98 100 76 100 50 C100 25 82 6 56 6 Z"
          fill={mainColor}
        />
        <g
          stroke={chairStroke}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M35 55 L34 32 C34 22 42 17 51 20 C58 22 61 29 61 38 L61 52" />
          <path d="M42 53 L42 35 C42 29 46 27 50 28 C53 29 54 33 54 38 L54 51" />
          <path d="M35 55 L58 49 L80 57 L57 65 Z" fill={mainColor} />
          <path d="M35 55 L35 61 L57 70 L80 62 L80 57" />
          <path d="M38 62 L38 78 L44 80 L44 65" />
          <path d="M55 69 L55 86 L61 84 L61 68" />
          <path d="M74 64 L74 79 L79 77 L79 62" />
          <path d="M51 67 L51 74" />
        </g>
      </svg>

      {/* Transparent extracted USEATIFY wordmark + tagline */}
      <div className="flex flex-col items-start justify-center leading-none">
        <img
          src={WORDMARK_IMAGE_URL}
          alt="USEATIFY"
          className={`w-auto object-contain object-left ${
            compact ? 'h-[19px] sm:h-[21px]' : 'h-[22px] sm:h-[24px]'
          } ${inverted ? 'brightness-0 invert opacity-95' : ''}`}
        />
        <span
          className={`mt-1 font-medium whitespace-nowrap ${
            inverted ? 'text-[#FFF9E7]/90' : 'text-[#07834D]'
          } ${compact ? 'text-[10px] sm:text-[10.5px]' : 'text-[11px]'}`}
        >
          Một chạm giữ chỗ, an tâm học tập
        </span>
      </div>
    </div>
  );
}
