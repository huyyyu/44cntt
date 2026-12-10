import React, { useState } from 'react';
import {
  CalendarHeart,
  Check,
  ExternalLink,
  Link2,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { formatRelativeReviewTime } from '../hooks/useUseatifyStore';
import { MinigameEntry } from '../types';
import { ScrollReveal } from './ScrollReveal';

interface EventsViewProps {
  entries: MinigameEntry[];
  onAddEntry: (input: {
    fullName: string;
    className: string;
    faculty: string;
    postUrl: string;
  }) => void;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function EventsView({ entries, onAddEntry }: EventsViewProps) {
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [faculty, setFaculty] = useState('');
  const [postUrl, setPostUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const approvedEntries = entries.filter((entry) => entry.status === 'approved');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setFormError('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (!className.trim()) {
      setFormError('Vui lòng nhập tên lớp của bạn.');
      return;
    }
    if (!faculty.trim()) {
      setFormError('Vui lòng nhập tên khoa của bạn.');
      return;
    }
    if (!postUrl.trim() || !isValidHttpUrl(postUrl)) {
      setFormError(
        'Vui lòng dán đường dẫn (link) bài post hợp lệ bắt đầu bằng https:// hoặc http://.'
      );
      return;
    }

    onAddEntry({
      fullName,
      className,
      faculty,
      postUrl,
    });

    setFullName('');
    setClassName('');
    setFaculty('');
    setPostUrl('');
    setFormError('');
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 4500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6 space-y-10 pointer-events-auto">
      {/* Page Header */}
      <ScrollReveal>
        <header className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#A9D88B]/30 border border-[#A9D88B] text-[#07834D] text-xs font-bold">
            <CalendarHeart className="w-3.5 h-3.5" />
            <span>Sự kiện sắp tới · Cộng đồng sinh viên ULIS</span>
          </div>

          <div className="flex items-center justify-center gap-3.5 sm:gap-5">
            <span className="hidden sm:block h-[2.5px] w-10 sm:w-14 bg-[#07834D] rounded-full shrink-0" />
            <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#31563C] tracking-tight leading-snug">
              [MINIGAME] - Chia sẻ góc ngồi &ldquo;tủ&rdquo; của bạn tại Homies
            </h1>
            <span className="hidden sm:block h-[2.5px] w-10 sm:w-14 bg-[#07834D] rounded-full shrink-0" />
          </div>

          <p className="text-[15px] text-[#31563C]/85 leading-relaxed">
            Kêu gọi sinh viên ULIS tạo bài post chia sẻ cơ sở hoặc góc ngồi Homies yêu thích lên
            trang cá nhân của mình, cùng tạo sự tương tác sôi nổi và lan tỏa những trải nghiệm học
            tập thực tế đến cộng đồng người dùng USEATIFY.
          </p>
        </header>
      </ScrollReveal>

      {/* Main 2-Column Layout: Event Brief + Registration Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: How to join & event highlights */}
        <ScrollReveal className="lg:col-span-5 space-y-5">
          <section className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(49,86,60,0.05)]">
            <div className="flex items-center gap-2 text-[#07834D]">
              <Sparkles className="w-5 h-5 shrink-0" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#31563C]">
                Thể lệ tham gia Minigame
              </h2>
            </div>

            <ol className="space-y-3 text-sm text-[#31563C]/90 leading-relaxed">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#07834D] text-[#FFF9E7] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Chụp ảnh và đăng bài viết chia sẻ cơ sở hoặc góc ngồi &ldquo;tủ&rdquo; yêu thích
                  của bạn tại Homies (Đa năng, Thư viện A2, B2 hoặc C3) lên trang cá nhân ở chế độ
                  công khai.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#07834D] text-[#FFF9E7] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Chia sẻ cảm nhận thực tế về không gian, ánh sáng, ổ cắm hoặc kỷ niệm học tập đáng
                  nhớ tại góc ngồi ấy để gợi ý cho các ULIS-ers khác.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#07834D] text-[#FFF9E7] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Sao chép đường dẫn (link) bài đăng và hoàn tất mẫu đăng ký bên cạnh để Ban tổ
                  chức ghi nhận bài dự thi hợp lệ.
                </span>
              </li>
            </ol>

            <div className="pt-3 border-t border-[#A9D88B]/50 flex items-center justify-between gap-2 text-xs font-semibold text-[#07834D]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>Đã duyệt {approvedEntries.length} bài chia sẻ</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#A9D88B]/35 text-[#31563C]">
                Đang mở đơn
              </span>
            </div>
          </section>
        </ScrollReveal>

        {/* Right: Registration Form */}
        <ScrollReveal delayMs={70} className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-7 space-y-4 shadow-[0_2px_10px_rgba(49,86,60,0.05)]"
          >
            <div className="pb-3 border-b border-[#A9D88B]/40">
              <h2 className="text-lg font-extrabold text-[#31563C]">
                Đăng ký tham gia Minigame
              </h2>
              <p className="mt-1 text-xs sm:text-[13.5px] text-[#31563C]/80">
                Điền đầy đủ 4 thông tin bên dưới để gửi link bài post chia sẻ góc ngồi Homies của
                bạn.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="mg-fullname"
                  className="block text-sm font-semibold text-[#31563C]"
                >
                  Họ tên <span className="text-rose-600">*</span>
                </label>
                <input
                  id="mg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="mg-class"
                  className="block text-sm font-semibold text-[#31563C]"
                >
                  Lớp <span className="text-rose-600">*</span>
                </label>
                <input
                  id="mg-class"
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Nhập tên lớp"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="mg-faculty"
                  className="block text-sm font-semibold text-[#31563C]"
                >
                  Khoa <span className="text-rose-600">*</span>
                </label>
                <input
                  id="mg-faculty"
                  type="text"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  placeholder="VD: Khoa Sư phạm Tiếng Anh"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="mg-post-url"
                  className="block text-sm font-semibold text-[#31563C]"
                >
                  Link bài post tham gia <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-[#07834D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="mg-post-url"
                    type="url"
                    value={postUrl}
                    onChange={(e) => setPostUrl(e.target.value)}
                    placeholder="https://www.facebook.com/..."
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                  />
                </div>
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2"
              >
                {formError}
              </p>
            )}

            {submittedNotice && (
              <div
                role="status"
                className="flex items-center gap-2 text-sm font-medium text-[#31563C] bg-[#A9D88B]/30 border border-[#A9D88B] rounded-xl px-3.5 py-2.5"
              >
                <Check className="w-4 h-4 text-[#07834D] shrink-0" />
                <span>
                  Đăng ký thành công! Bài chia sẻ của bạn đang chờ Quản trị viên phê duyệt để xuất
                  hiện cho mọi người cùng xem.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-bold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-[0.99] rounded-full transition-[background-color,transform] cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Gửi đăng ký tham gia Minigame</span>
            </button>
          </form>
        </ScrollReveal>
      </div>

      {/* Live List of Approved Submissions */}
      <section aria-label="Danh sách bài chia sẻ đã được phê duyệt" className="space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#A9D88B]/70">
          <h2 className="text-lg font-extrabold text-[#31563C]">
            Danh sách bài chia sẻ được duyệt ({approvedEntries.length})
          </h2>
        </div>

        {approvedEntries.length === 0 ? (
          <div className="bg-[#FFFDF5] border border-[#A9D88B]/70 rounded-2xl p-6 text-center text-sm text-[#31563C]/75">
            Chưa có bài dự thi nào được phê duyệt. Hãy gửi bài chia sẻ góc ngồi &ldquo;tủ&rdquo;
            của bạn tại Homies để chờ Quản trị viên xét duyệt!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {approvedEntries.map((entry) => (
              <article
                key={entry.id}
                className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-[0_2px_8px_rgba(49,86,60,0.04)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[15.5px] font-bold text-[#31563C] truncate">
                      {entry.fullName}
                    </h3>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#07834D] mt-0.5">
                      {entry.className} · {entry.faculty}
                    </p>
                  </div>
                  <span className="text-[11.5px] text-[#31563C]/65 whitespace-nowrap shrink-0">
                    {formatRelativeReviewTime(entry.submittedAtIso)}
                  </span>
                </div>

                <a
                  href={entry.postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#07834D] hover:underline underline-offset-4 break-all"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{entry.postUrl}</span>
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
