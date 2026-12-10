import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link2, Music, Pause, Play, Repeat, Volume2, VolumeX, X } from 'lucide-react';
import { VNU_STUDENT_ILLUSTRATION_URL } from '../data/initialData';
import {
  extractYouTubeVideoId,
  loadYouTubeIframeApi,
  YTPlayerInstance,
} from '../utils/youtube';

interface StudyGirlOverlayProps {
  studyAudioUrl: string | null;
  onNavigateToMedia: () => void;
}

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function AnimatedStudyCharacter({
  spotlight = false,
  isPlaying = false,
}: {
  spotlight?: boolean;
  isPlaying?: boolean;
}) {
  return (
    <div className="relative w-full select-none">
      {/* Warm desk lamp glow positioned on the right side (after horizontal flip) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute right-[10%] top-[14%] rounded-full bg-[#FFE28A]/55 blur-2xl animate-lamp-pulse ${
          spotlight ? 'w-32 h-32 sm:w-44 sm:h-44' : 'w-14 h-14'
        }`}
      />

      {/* Floating musical notes rising from headphones (left-center after flip) */}
      {spotlight && isPlaying && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[28%] top-[10%] z-20 flex items-center gap-2 text-[#07834D]"
        >
          <span className="animate-music-note-1 text-lg sm:text-2xl font-bold drop-shadow-xs">
            ♪
          </span>
          <span className="animate-music-note-2 text-base sm:text-xl font-bold text-[#A9D88B] drop-shadow-xs">
            ♫
          </span>
          <span className="animate-music-note-3 text-lg sm:text-2xl font-bold text-[#FFF9E7] drop-shadow-xs">
            ♪
          </span>
        </div>
      )}

      {/* Character wrapper with gentle lifelike writing rhythm */}
      <div className="relative animate-study-writing">
        {/* Horizontally flipped left-to-right VNU student writing illustration */}
        <img
          src={VNU_STUDENT_ILLUSTRATION_URL}
          alt="Sinh viên VNU đang ngồi viết bài"
          draggable={false}
          className="w-full h-auto object-contain -scale-x-100 block drop-shadow-sm"
        />

        {/* Subtle animated writing strokes over the open notebook (center-right after flip) */}
        <svg
          viewBox="0 0 100 40"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-[52%] top-[69%] w-[15%] h-auto opacity-80"
        >
          <path
            d="M8 14 Q 28 11, 46 15 T 88 13"
            stroke="#31563C"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="animate-writing-stroke"
          />
          <path
            d="M12 24 Q 34 21, 56 25 T 84 22"
            stroke="#07834D"
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-writing-stroke"
            style={{ animationDelay: '0.8s' }}
          />
        </svg>
      </div>
    </div>
  );
}

export function StudyGirlOverlay({
  studyAudioUrl,
  onNavigateToMedia,
}: StudyGirlOverlayProps) {
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const isSpotlightOpenRef = useRef(false);
  const isMutedRef = useRef(false);

  const ytVideoId = extractYouTubeVideoId(studyAudioUrl);

  useEffect(() => {
    isSpotlightOpenRef.current = isSpotlightOpen;
  }, [isSpotlightOpen]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Close spotlight on Escape key
  useEffect(() => {
    if (!isSpotlightOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSpotlightOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSpotlightOpen]);

  // Lock body scroll & pause audio/YouTube when closing spotlight
  useEffect(() => {
    if (!isSpotlightOpen) {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        audio.pause();
      }
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // Ignore
        }
      }
      setIsPlaying(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isSpotlightOpen]);

  // Initialize hidden YouTube player when studyAudioUrl is a YouTube link
  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setAudioError('');
    setIsPlaying(false);

    if (!ytVideoId) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore
        }
        ytPlayerRef.current = null;
      }
      ytReadyRef.current = false;
      return;
    }

    let cancelled = false;
    ytReadyRef.current = false;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytContainerRef.current) return;

        // Clear previous mount inside container
        ytContainerRef.current.innerHTML = '';
        const mountNode = document.createElement('div');
        ytContainerRef.current.appendChild(mountNode);

        const player = new YT.Player(mountNode, {
          height: '200',
          width: '200',
          videoId: ytVideoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            loop: 1,
            playlist: ytVideoId,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytReadyRef.current = true;
              try {
                const dur = event.target.getDuration();
                if (Number.isFinite(dur) && dur > 0) {
                  setDuration(dur);
                }
                if (isMutedRef.current) {
                  event.target.mute();
                } else {
                  event.target.unMute();
                }
                if (isSpotlightOpenRef.current) {
                  event.target.playVideo();
                }
              } catch {
                // Ignore
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                setAudioError('');
                try {
                  const dur = event.target.getDuration();
                  if (Number.isFinite(dur) && dur > 0) {
                    setDuration(dur);
                  }
                } catch {
                  // Ignore
                }
              } else if (event.data === YT.PlayerState.PAUSED) {
                setIsPlaying(false);
              } else if (event.data === YT.PlayerState.ENDED) {
                // Guaranteed auto-repeat
                try {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                } catch {
                  setIsPlaying(false);
                }
              }
            },
            onError: () => {
              if (cancelled) return;
              setIsPlaying(false);
              setAudioError(
                'Video YouTube này không hỗ trợ phát nhúng hoặc không khả dụng. Vui lòng thử link YouTube khác ở mục Quản lý nội dung.'
              );
            },
          },
        });

        ytPlayerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setAudioError('Không thể kết nối trình phát nhạc YouTube.');
        }
      });

    return () => {
      cancelled = true;
      ytReadyRef.current = false;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore
        }
        ytPlayerRef.current = null;
      }
    };
  }, [ytVideoId]);

  // Poll YouTube player progress while spotlight is open and playing
  useEffect(() => {
    if (!ytVideoId || !isSpotlightOpen || !isPlaying) return;
    const timer = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player || !ytReadyRef.current) return;
      try {
        const cur = player.getCurrentTime();
        const dur = player.getDuration();
        if (Number.isFinite(cur)) setCurrentTime(cur);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // Ignore
      }
    }, 300);

    return () => window.clearInterval(timer);
  }, [ytVideoId, isSpotlightOpen, isPlaying]);

  const handleOpenSpotlight = () => {
    setIsSpotlightOpen(true);
    isSpotlightOpenRef.current = true;
    setAudioError('');

    if (ytVideoId) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          if (isMuted) {
            ytPlayerRef.current.mute();
          } else {
            ytPlayerRef.current.unMute();
          }
          ytPlayerRef.current.playVideo();
        } catch {
          setAudioError('Bấm nút Phát để bắt đầu nghe nhạc YouTube.');
        }
      }
      return;
    }

    // Fallback direct audio element
    const audio = audioRef.current;
    if (audio && studyAudioUrl) {
      audio.currentTime = audio.currentTime || 0;
      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            setIsPlaying(false);
            setAudioError('Trình duyệt tạm chặn phát tự động. Bấm nút Phát để nghe nhạc.');
          });
      }
    }
  };

  const handleCloseSpotlight = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore
      }
    }
    setIsPlaying(false);
    setIsSpotlightOpen(false);
  };

  const handleTogglePlay = () => {
    if (!studyAudioUrl) return;
    setAudioError('');

    if (ytVideoId) {
      const player = ytPlayerRef.current;
      if (!player || !ytReadyRef.current) {
        setAudioError('Trình phát YouTube đang tải, vui lòng đợi một lát.');
        return;
      }
      try {
        if (isPlaying) {
          player.pauseVideo();
          setIsPlaying(false);
        } else {
          if (isMuted) player.mute();
          else player.unMute();
          player.playVideo();
        }
      } catch {
        setAudioError('Không thể điều khiển phát nhạc YouTube.');
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioError('Không thể phát tệp nhạc này.'));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (ytVideoId && ytPlayerRef.current && ytReadyRef.current) {
      try {
        if (nextMuted) ytPlayerRef.current.mute();
        else ytPlayerRef.current.unMute();
      } catch {
        // Ignore
      }
      return;
    }

    const audio = audioRef.current;
    if (audio) {
      audio.muted = nextMuted;
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (!Number.isFinite(val)) return;

    if (ytVideoId && ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.seekTo(val, true);
        setCurrentTime(val);
      } catch {
        // Ignore
      }
      return;
    }

    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleGoToMedia = () => {
    handleCloseSpotlight();
    onNavigateToMedia();
  };

  return (
    <>
      {/* Hidden offscreen YouTube player container when studyAudioUrl is a YouTube link */}
      {ytVideoId && (
        <div
          aria-hidden="true"
          className="fixed -left-[9999px] top-0 w-[200px] h-[200px] opacity-0 pointer-events-none overflow-hidden"
        >
          <div ref={ytContainerRef} />
        </div>
      )}

      {/* Fallback direct audio element for non-YouTube URLs */}
      {studyAudioUrl && !ytVideoId && (
        <audio
          ref={audioRef}
          src={studyAudioUrl}
          loop
          preload="auto"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={(e) => {
            const el = e.currentTarget;
            el.currentTime = 0;
            el.play().catch(() => {
              setIsPlaying(false);
            });
          }}
          onError={() => {
            setIsPlaying(false);
            setAudioError(
              'Không thể tải âm thanh. Vui lòng kiểm tra lại đường dẫn ở mục Quản lý nội dung.'
            );
          }}
        />
      )}

      {/* Persistent Fixed Bottom-Left Ambient Background Character (z-0, behind foreground cards) */}
      {!isSpotlightOpen && (
        <div className="fixed bottom-1 left-0 sm:left-2 z-0 pointer-events-none">
          <button
            type="button"
            onClick={handleOpenSpotlight}
            aria-label="Mở góc học tập cùng sinh viên VNU và nghe nhạc"
            className="group relative pointer-events-auto block w-44 sm:w-56 md:w-64 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07834D] rounded-2xl cursor-pointer transition-all duration-300 ease-out opacity-[0.26] blur-[1.2px] hover:opacity-100 hover:blur-0 hover:scale-[1.04] focus-visible:opacity-100 focus-visible:blur-0"
          >
            {/* Subtle hover label */}
            <span className="pointer-events-none absolute -top-7 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#07834D] text-[#FFF9E7] text-[11.5px] font-semibold shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap">
              <Music className="w-3 h-3" />
              <span>Nhấn để học cùng nhạc</span>
            </span>

            <AnimatedStudyCharacter spotlight={false} isPlaying={false} />
          </button>
        </div>
      )}

      {/* Centered Spotlight Mode with Blurred Backdrop & Music Player */}
      <AnimatePresence>
        {isSpotlightOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Góc học tập và phát nhạc USEATIFY"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            onClick={handleCloseSpotlight}
            className="fixed inset-0 z-50 bg-[#1B3022]/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            {/* Top-right Close button */}
            <button
              type="button"
              onClick={handleCloseSpotlight}
              aria-label="Đóng góc học tập"
              className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFF9E7]/95 hover:bg-white text-[#31563C] border border-[#A9D88B] text-xs sm:text-sm font-bold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Đóng</span>
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.86, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 18 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl flex flex-col items-center gap-5"
            >
              {/* Main Spotlight Flipped Character */}
              <div className="w-full max-w-[520px] px-2 pt-4">
                <AnimatedStudyCharacter spotlight isPlaying={isPlaying} />
              </div>

              {/* Clean Cream/Forest Green Music Control Card */}
              <div className="w-full max-w-lg bg-[#FFF9E7]/95 border border-[#A9D88B] rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                {studyAudioUrl ? (
                  <>
                    <div className="flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
                        className="w-11 h-11 rounded-full bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer shadow-xs"
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5 fill-current" />
                        ) : (
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-[15px] font-bold text-[#31563C] flex items-center gap-2">
                          <Music className="w-4 h-4 text-[#07834D] shrink-0" />
                          <span>{isPlaying ? 'Đang phát nhạc học tập' : 'Đã tạm dừng'}</span>
                        </p>
                        <p className="text-[11.5px] font-semibold text-[#07834D] inline-flex items-center gap-1 mt-0.5">
                          <Repeat className="w-3 h-3 shrink-0" />
                          <span>Tự động phát lại</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
                        className="w-9 h-9 rounded-full bg-[#A9D88B]/30 hover:bg-[#A9D88B]/50 text-[#31563C] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Seekable Progress Bar */}
                    <div className="space-y-1">
                      <input
                        type="range"
                        min={0}
                        max={duration || 0}
                        step={0.5}
                        value={Math.min(currentTime, duration || 0)}
                        onChange={handleSeek}
                        aria-label="Tiến độ phát nhạc"
                        className="w-full h-1.5 accent-[#07834D] bg-[#A9D88B]/50 rounded-full cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#31563C]/75 tabular-nums">
                        <span>{formatClock(currentTime)}</span>
                        <span>{formatClock(duration)}</span>
                      </div>
                    </div>

                    {audioError && (
                      <p role="alert" className="text-xs font-medium text-rose-700">
                        {audioError}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[#31563C] flex items-center gap-1.5">
                        <Music className="w-4 h-4 text-[#07834D]" />
                        <span>Chưa có nhạc nền học tập</span>
                      </p>
                      <p className="text-xs text-[#31563C]/80 leading-relaxed">
                        Dán đường dẫn YouTube trong mục Quản lý nội dung của Quản trị viên để phát
                        nhạc khi nhấn vào nhân vật.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleGoToMedia}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-95 rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Mở Quản lý nội dung</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
