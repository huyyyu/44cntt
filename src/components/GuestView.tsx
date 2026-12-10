import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ImagePlus,
  MapPin,
  MessageSquare,
  Send,
  Star,
  X,
} from 'lucide-react';
import {
  formatRelativeReviewTime,
  formatTimeToday,
  getOccupancyLevel,
  getOccupancyMeta,
  getOccupancyRate,
  isFacilityOpenNow,
} from '../hooks/useUseatifyStore';
import { FacilityId, HomiesFacility, StudentReview } from '../types';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

type FacilityFilter = 'all' | 'spacious' | 'open';

interface GuestViewProps {
  facilities: HomiesFacility[];
  reviews: StudentReview[];
  onAddReview: (input: {
    facilityId: FacilityId;
    authorName: string;
    isAnonymous: boolean;
    rating: number;
    comment: string;
    imageDataUrl?: string;
  }) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Cần cải thiện nhiều',
  2: 'Chưa hài lòng',
  3: 'Ổn, đáp ứng cơ bản',
  4: 'Tốt, dễ học tập',
  5: 'Rất hài lòng',
};

export function GuestView({ facilities, reviews, onAddReview }: GuestViewProps) {
  const [activeFilter, setActiveFilter] = useState<FacilityFilter>('all');
  const [selectedReviewFacilityFilter, setSelectedReviewFacilityFilter] = useState<
    FacilityId | 'all'
  >('all');

  const [formFacilityId, setFormFacilityId] = useState<FacilityId>('da-nang');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(true);
  const [authorName, setAuthorName] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string>('');
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);

  const feedbackSectionRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const now = new Date();

  const totalCapacity = facilities.reduce((sum, f) => sum + f.capacity, 0);
  const totalOccupied = facilities.reduce((sum, f) => sum + f.occupied, 0);
  const totalAvailable = totalCapacity - totalOccupied;

  const filteredFacilities = useMemo(() => {
    return facilities.filter((facility) => {
      if (activeFilter === 'spacious') {
        return getOccupancyRate(facility.occupied, facility.capacity) < 50;
      }
      if (activeFilter === 'open') {
        return isFacilityOpenNow(facility, now);
      }
      return true;
    });
  }, [facilities, activeFilter, now]);

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'approved'),
    [reviews]
  );

  const filteredReviews = useMemo(() => {
    if (selectedReviewFacilityFilter === 'all') return approvedReviews;
    return approvedReviews.filter((r) => r.facilityId === selectedReviewFacilityFilter);
  }, [approvedReviews, selectedReviewFacilityFilter]);

  const averageRating = useMemo(() => {
    if (filteredReviews.length === 0) return '0.0';
    const avg = filteredReviews.reduce((sum, r) => sum + r.rating, 0) / filteredReviews.length;
    return avg.toFixed(1);
  }, [filteredReviews]);

  const handleJumpToReview = (facilityId: FacilityId) => {
    setFormFacilityId(facilityId);
    setSelectedReviewFacilityFilter(facilityId);
    feedbackSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Ảnh tải lên cần có dung lượng dưới 4MB.');
      return;
    }
    setFormError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImagePreviewUrl(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 8) {
      setFormError('Vui lòng nhập nhận xét tối thiểu 8 ký tự để góp ý rõ ràng hơn.');
      return;
    }
    if (!isAnonymous && !authorName.trim()) {
      setFormError('Vui lòng nhập tên hiển thị hoặc chọn chế độ gửi ẩn danh.');
      return;
    }

    onAddReview({
      facilityId: formFacilityId,
      authorName,
      isAnonymous,
      rating,
      comment,
      imageDataUrl: imagePreviewUrl,
    });

    setComment('');
    setAuthorName('');
    setRating(5);
    handleClearImage();
    setFormError('');
    setSubmitSuccess(true);
    setSelectedReviewFacilityFilter('all');
    window.setTimeout(() => setSubmitSuccess(false), 4000);
  };

  const getFacilityNameById = (id: FacilityId) =>
    facilities.find((f) => f.id === id)?.name ?? id;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-14 pointer-events-auto">
      {/* Page Title & Quick Filters */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#31563C]">
              Tra cứu chỗ ngồi các cơ sở Homies ULIS
            </h1>
            <p className="text-sm sm:text-[15px] text-[#31563C]/85 leading-relaxed">
              Hiện tại toàn hệ thống còn{' '}
              <strong className="text-[#07834D] tabular-nums">{totalAvailable} chỗ trống</strong> (
              <span className="tabular-nums">
                {totalOccupied}/{totalCapacity}
              </span>{' '}
              chỗ đang sử dụng), đồng bộ trực tiếp từ nhân viên trực.
            </p>
          </div>

          <div
            role="group"
            aria-label="Bộ lọc nhanh cơ sở Homies"
            className="inline-flex items-stretch rounded-full overflow-hidden bg-[#07834D] border border-[#07834D] divide-x divide-[#FFF9E7]/25 self-start md:self-auto"
          >
            {(
              [
                { id: 'all', label: 'Tất cả (4)' },
                { id: 'spacious', label: 'Còn nhiều chỗ' },
                { id: 'open', label: 'Đang mở cửa' },
              ] as { id: FacilityFilter; label: string }[]
            ).map((filterOption) => {
              const active = activeFilter === filterOption.id;
              return (
                <button
                  key={filterOption.id}
                  type="button"
                  onClick={() => setActiveFilter(filterOption.id)}
                  className={`px-4 py-2 text-xs sm:text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#FFF9E7] text-[#31563C] font-bold'
                      : 'text-[#FFF9E7] hover:bg-white/12 font-medium'
                  }`}
                >
                  {filterOption.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Occupancy Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-[13.5px] text-[#31563C]/80">
          <span className="font-semibold">Quy ước mức độ đông đúc:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#07834D]" aria-hidden="true" />
            <span>Dưới 50%: Thoáng chỗ</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" aria-hidden="true" />
            <span>Từ 50% đến 85%: Khá đông</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-600" aria-hidden="true" />
            <span>Trên 85%: Sắp đầy / Quá tải</span>
          </span>
        </div>

        {/* Facility Cards Grid */}
        {filteredFacilities.length === 0 ? (
          <div className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-bold text-[#31563C]">
              Không có cơ sở Homies phù hợp với bộ lọc đang chọn
            </p>
            <p className="text-sm text-[#31563C]/80 max-w-md mx-auto">
              {activeFilter === 'open'
                ? 'Hiện đã ngoài khung giờ mở cửa tiêu chuẩn của các cơ sở. Bạn có thể bấm nút bên dưới để xem toàn bộ danh sách.'
                : 'Các cơ sở hiện đều có tỷ lệ sử dụng từ 50% trở lên. Hãy xem toàn bộ danh sách để chọn địa điểm ít đông nhất.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="mt-1 inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-95 rounded-full transition-colors cursor-pointer"
            >
              Hiển thị cả 4 cơ sở
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredFacilities.map((facility, idx) => {
              const available = facility.capacity - facility.occupied;
              const rate = getOccupancyRate(facility.occupied, facility.capacity);
              const level = getOccupancyLevel(facility.occupied, facility.capacity);
              const meta = getOccupancyMeta(level);
              const openNow = isFacilityOpenNow(facility, now);
              const facilityReviewCount = approvedReviews.filter(
                (r) => r.facilityId === facility.id
              ).length;

              return (
                <ScrollReveal key={facility.id} delayMs={idx * 80}>
                  <article className="h-full bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl overflow-hidden flex flex-col">
                    <div className="aspect-video bg-black overflow-hidden border-b border-[#A9D88B]/40">
                      <SafeImage
                        src={facility.imageUrl}
                        alt={facility.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="text-[18px] font-bold text-[#31563C] leading-snug">
                              {facility.name}
                            </h2>
                            <p className="mt-1 text-[13.5px] text-[#31563C]/80 flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#07834D] shrink-0" />
                              <span>{facility.location}</span>
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 ${meta.bgTint} ${meta.textColor} ${meta.borderTint}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        <div className="space-y-1 text-[13.5px] text-[#31563C]/80 leading-relaxed">
                          <p className="flex items-start gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#07834D] shrink-0 mt-0.5" />
                            <span>{facility.openingHoursText}</span>
                          </p>
                          <p className="pl-5 text-[13px] text-[#31563C]/70">
                            Trạng thái theo giờ mở cửa:{' '}
                            <span
                              className={
                                openNow ? 'text-[#07834D] font-semibold' : 'text-[#31563C]/80'
                              }
                            >
                              {openNow ? 'Đang mở cửa' : 'Ngoài giờ mở cửa chuẩn'}
                            </span>
                          </p>
                        </div>

                        <div className="grid grid-cols-3 divide-x divide-[#A9D88B]/40 border-y border-[#A9D88B]/40 py-3">
                          <div className="pr-2 sm:pr-3">
                            <p className="text-xs text-[#31563C]/70">Tổng số chỗ</p>
                            <p className="mt-0.5 text-xl font-bold text-[#31563C] tabular-nums">
                              {facility.capacity}
                            </p>
                          </div>
                          <div className="px-2.5 sm:px-3">
                            <p className="text-xs text-[#31563C]/70">Đang sử dụng</p>
                            <p className="mt-0.5 text-xl font-bold text-[#31563C] tabular-nums">
                              {facility.occupied}
                            </p>
                          </div>
                          <div className="pl-2.5 sm:pl-3">
                            <p className="text-xs text-[#31563C]/70">Còn trống</p>
                            <p
                              className={`mt-0.5 text-2xl font-extrabold tabular-nums leading-tight ${meta.availableColor}`}
                            >
                              {available}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-[#31563C]/75">
                            <span>Tỷ lệ sử dụng</span>
                            <span className="font-bold text-[#31563C] tabular-nums">{rate}%</span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={rate}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Tỷ lệ lấp đầy tại ${facility.name}`}
                            className="h-2 w-full bg-[#A9D88B]/30 rounded-full overflow-hidden"
                          >
                            <div
                              className={`h-full rounded-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${meta.barColor}`}
                              style={{ transform: `scaleX(${rate / 100})` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#A9D88B]/40 flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 text-xs text-[#31563C]/75">
                          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                            <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-[#A9D88B]" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#07834D]" />
                          </span>
                          <span className="tabular-nums">
                            Cập nhật gần nhất: {formatTimeToday(facility.lastUpdatedIso)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleJumpToReview(facility.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07834D] hover:underline underline-offset-4 active:scale-95 transition-transform whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Góp ý ({facilityReviewCount})</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </section>

      {/* Feedback & Review Section */}
      <section
        id="homies-feedback-section"
        ref={feedbackSectionRef}
        className="scroll-mt-24 pt-10 border-t border-[#A9D88B]/60"
      >
        <ScrollReveal>
          <div className="mb-7 space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#31563C]">
              Đánh giá và góp ý từng cơ sở Homies
            </h2>
            <p className="text-sm sm:text-[15px] text-[#31563C]/80 max-w-2xl">
              Sinh viên có thể chấm điểm, tải ảnh thực tế và gửi góp ý ẩn danh về cơ sở vật chất,
              ổ cắm điện, điều hòa hoặc mức độ yên tĩnh tại các cơ sở.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Submission Form */}
          <ScrollReveal className="lg:col-span-5">
            <form
              onSubmit={handleSubmitReview}
              className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div>
                <h3 className="text-base font-bold text-[#31563C]">Gửi đánh giá mới</h3>
                <p className="text-xs text-[#31563C]/70 mt-0.5">
                  Đánh giá sau khi gửi sẽ được Quản trị viên xem xét và phê duyệt trước khi hiển
                  thị công khai.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-facility"
                  className="block text-sm font-semibold text-[#31563C]"
                >
                  Chọn cơ sở Homies
                </label>
                <select
                  id="review-facility"
                  value={formFacilityId}
                  onChange={(e) => setFormFacilityId(e.target.value as FacilityId)}
                  className="w-full h-10 px-3 rounded-xl border border-[#A9D88B] bg-[#FFF9E7] text-sm text-[#31563C] focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                >
                  {facilities.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} - {f.location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-sm font-semibold text-[#31563C]">
                  Mức độ hài lòng
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    className="flex items-center gap-0.5"
                    role="radiogroup"
                    aria-label="Chấm điểm từ 1 đến 5 sao"
                  >
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const filled = starValue <= (hoverRating || rating);
                      return (
                        <button
                          key={starValue}
                          type="button"
                          role="radio"
                          aria-checked={rating === starValue}
                          aria-label={`${starValue} sao`}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(starValue)}
                          className="p-1 rounded hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              filled ? 'text-amber-500 fill-amber-400' : 'text-[#A9D88B]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-medium text-[#31563C]/80">
                    {hoverRating || rating}/5 - {RATING_LABELS[hoverRating || rating]}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-0.5">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#07834D]"
                  />
                  <span className="text-sm text-[#31563C]">
                    Gửi ẩn danh (không hiển thị tên sinh viên)
                  </span>
                </label>

                {!isAnonymous && (
                  <div className="space-y-1">
                    <label
                      htmlFor="review-author"
                      className="block text-xs font-medium text-[#31563C]/80"
                    >
                      Tên hiển thị (ví dụ: Nguyễn Lan - QH2024)
                    </label>
                    <input
                      id="review-author"
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="Nhập tên hoặc khóa học của bạn"
                      className="w-full h-10 px-3 rounded-xl border border-[#A9D88B] bg-[#FFF9E7] text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-comment"
                  className="block text-sm font-semibold text-[#31563C]"
                >
                  Nhận xét và góp ý
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ tình trạng ổ cắm, điều hòa, bàn ghế hoặc độ yên tĩnh tại cơ sở..."
                  className="w-full px-3 py-2.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7] text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D] resize-y"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#31563C]">
                  Ảnh thực tế đính kèm (không bắt buộc)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="review-photo-upload"
                />

                {!imagePreviewUrl ? (
                  <label
                    htmlFor="review-photo-upload"
                    className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl border border-dashed border-[#07834D]/50 bg-[#FFF9E7] hover:bg-[#A9D88B]/20 text-xs font-medium text-[#31563C] transition-colors cursor-pointer text-center"
                  >
                    <ImagePlus className="w-4 h-4 text-[#07834D] shrink-0" />
                    <span>Chọn ảnh từ máy hoặc điện thoại (tối đa 4MB)</span>
                  </label>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-[#A9D88B] bg-black">
                    <img
                      src={imagePreviewUrl}
                      alt="Xem trước ảnh thực tế đính kèm"
                      className="w-full h-40 object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleClearImage}
                      aria-label="Xóa ảnh đính kèm"
                      className="absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black text-white text-xs cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Xóa ảnh</span>
                    </button>
                  </div>
                )}
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                >
                  {formError}
                </p>
              )}

              {submitSuccess && (
                <div
                  role="status"
                  className="flex items-center gap-2 text-xs font-medium text-[#31563C] bg-[#A9D88B]/35 border border-[#A9D88B] rounded-xl px-3 py-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#07834D] shrink-0" />
                  <span>
                    Đã gửi đánh giá thành công! Bình luận của bạn đang chờ Quản trị viên phê duyệt
                    trước khi hiển thị cho mọi người cùng xem.
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-95 rounded-full transition-[background-color,transform] cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Gửi đánh giá</span>
              </button>
            </form>
          </ScrollReveal>

          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#A9D88B]/50">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedReviewFacilityFilter('all')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                    selectedReviewFacilityFilter === 'all'
                      ? 'bg-[#07834D] text-[#FFF9E7]'
                      : 'bg-[#FFFDF5] border border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/20'
                  }`}
                >
                  Tất cả ({approvedReviews.length})
                </button>
                {facilities.map((f) => {
                  const count = approvedReviews.filter((r) => r.facilityId === f.id).length;
                  const active = selectedReviewFacilityFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedReviewFacilityFilter(f.id)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#07834D] text-[#FFF9E7]'
                          : 'bg-[#FFFDF5] border border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/20'
                      }`}
                    >
                      {f.shortName} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#31563C]/80 shrink-0 tabular-nums">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span className="font-bold text-[#31563C]">{averageRating}</span>
                <span>/ 5.0</span>
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-8 text-center text-sm text-[#31563C]/75">
                Chưa có đánh giá nào cho cơ sở này.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReviews.map((review) => (
                  <article
                    key={review.id}
                    className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#31563C]">{review.authorName}</p>
                        <p className="mt-0.5 text-xs text-[#31563C]/70">
                          <span className="text-[#07834D] font-semibold">
                            {getFacilityNameById(review.facilityId)}
                          </span>
                          {' · '}
                          <span>{formatRelativeReviewTime(review.createdAtIso)}</span>
                        </p>
                      </div>

                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`Đánh giá ${review.rating} trên 5 sao`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= review.rating
                                ? 'text-amber-500 fill-amber-400'
                                : 'text-[#A9D88B]/50'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-[#31563C]/90 leading-relaxed">{review.comment}</p>

                    {review.imageDataUrl && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              url: review.imageDataUrl!,
                              caption: `${getFacilityNameById(review.facilityId)} - ${review.authorName}`,
                            })
                          }
                          className="inline-block rounded-xl overflow-hidden border border-[#A9D88B] cursor-pointer"
                        >
                          <img
                            src={review.imageDataUrl}
                            alt={`Ảnh thực tế do sinh viên gửi tại ${getFacilityNameById(review.facilityId)}`}
                            className="h-32 w-48 object-cover hover:opacity-90 transition-opacity"
                          />
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Photo Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh kích thước lớn"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="bg-[#FFF9E7] rounded-2xl overflow-hidden max-w-2xl w-full border border-[#A9D88B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#A9D88B]/60">
              <span className="text-sm font-semibold text-[#31563C] truncate">
                {lightboxImage.caption}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Đóng ảnh"
                className="p-1.5 rounded-full text-[#31563C] hover:bg-[#A9D88B]/30 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}
