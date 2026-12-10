import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarHeart,
  Check,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Link2,
  LogOut,
  MessageSquare,
  Minus,
  Music,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import {
  formatRelativeReviewTime,
  formatTimeToday,
  getOccupancyLevel,
  getOccupancyMeta,
  getOccupancyRate,
} from '../hooks/useUseatifyStore';
import {
  FacilityId,
  HomiesFacility,
  MinigameEntry,
  MinigameEntryStatus,
  ReviewStatus,
  StudentReview,
  TeamMember,
} from '../types';
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from '../utils/youtube';
import { SafeImage } from './SafeImage';

export type StaffSectionTab = 'facilities' | 'media' | 'minigame' | 'comments';

interface StaffViewProps {
  facilities: HomiesFacility[];
  teamMembers: TeamMember[];
  reviews: StudentReview[];
  minigameEntries: MinigameEntry[];
  isAuthenticated: boolean;
  customFacilityImages: Partial<Record<FacilityId, string>>;
  customMemberImages: Record<string, string>;
  introVideoUrl: string | null;
  studyAudioUrl: string | null;
  studyAudioName: string;
  initialSection?: StaffSectionTab;
  onLogin: (username: string, password: string) => boolean;
  onLogout: () => void;
  onAdjustOccupied: (facilityId: FacilityId, delta: number) => void;
  onSetOccupied: (facilityId: FacilityId, value: number, actionLabel: string) => void;
  onSaveFacilityImage: (facilityId: FacilityId, file: File) => Promise<void>;
  onResetFacilityImage: (facilityId: FacilityId) => Promise<void>;
  onUpdateTeamMember: (
    memberId: string,
    updates: { name: string; className: string; faculty: string }
  ) => void;
  onSaveMemberImage: (memberId: string, file: File) => Promise<void>;
  onClearMemberImage: (memberId: string) => Promise<void>;
  onSaveIntroVideo: (youtubeUrl: string) => Promise<void>;
  onClearIntroVideo: () => Promise<void>;
  onSaveStudyAudio: (youtubeUrl: string) => Promise<void>;
  onClearStudyAudio: () => Promise<void>;
  onUpdateReviewStatus: (reviewId: string, status: ReviewStatus) => void;
  onDeleteReview: (reviewId: string) => void;
  onUpdateMinigameStatus: (entryId: string, status: MinigameEntryStatus) => void;
  onDeleteMinigameEntry: (entryId: string) => void;
  onSwitchToGuest: () => void;
  onSwitchToHome: () => void;
  onSwitchToTeam: () => void;
  onSwitchToEvents: () => void;
}

interface PendingMediaFile {
  file: File;
  previewUrl: string;
}

interface MemberDraft {
  name: string;
  className: string;
  faculty: string;
}

function buildMemberDrafts(members: TeamMember[]): Record<string, MemberDraft> {
  const map: Record<string, MemberDraft> = {};
  for (const m of members) {
    map[m.id] = {
      name: m.name,
      className: m.className,
      faculty: m.faculty,
    };
  }
  return map;
}

export function StaffView({
  facilities,
  teamMembers,
  reviews,
  minigameEntries,
  isAuthenticated,
  customFacilityImages,
  customMemberImages,
  introVideoUrl,
  studyAudioUrl,
  studyAudioName,
  initialSection = 'facilities',
  onLogin,
  onLogout,
  onAdjustOccupied,
  onSetOccupied,
  onSaveFacilityImage,
  onResetFacilityImage,
  onUpdateTeamMember,
  onSaveMemberImage,
  onClearMemberImage,
  onSaveIntroVideo,
  onClearIntroVideo,
  onSaveStudyAudio,
  onClearStudyAudio,
  onUpdateReviewStatus,
  onDeleteReview,
  onUpdateMinigameStatus,
  onDeleteMinigameEntry,
  onSwitchToGuest,
  onSwitchToHome,
  onSwitchToTeam,
  onSwitchToEvents,
}: StaffViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [sectionTab, setSectionTab] = useState<StaffSectionTab>(initialSection);

  const [selectedFacilityId, setSelectedFacilityId] = useState<FacilityId>('da-nang');
  const [manualInput, setManualInput] = useState<string>('');
  const [manualError, setManualError] = useState<string>('');
  const [statusFeedback, setStatusFeedback] = useState<string>('');
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);

  // Per-facility photo states
  const [pendingImages, setPendingImages] = useState<
    Partial<Record<FacilityId, PendingMediaFile>>
  >({});
  const [savingImageId, setSavingImageId] = useState<FacilityId | null>(null);
  const [savedImageNotice, setSavedImageNotice] = useState<
    Partial<Record<FacilityId, string>>
  >({});
  const [imageErrorMap, setImageErrorMap] = useState<Partial<Record<FacilityId, string>>>({});

  // Homepage intro video states (YouTube URL)
  const [videoUrlInput, setVideoUrlInput] = useState<string>(introVideoUrl ?? '');
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoNotice, setVideoNotice] = useState('');
  const [videoError, setVideoError] = useState('');

  // Study ambient audio states (YouTube URL for bottom-left VNU student character)
  const [audioUrlInput, setAudioUrlInput] = useState<string>(studyAudioUrl ?? '');
  const [savingAudio, setSavingAudio] = useState(false);
  const [audioNotice, setAudioNotice] = useState('');
  const [audioError, setAudioError] = useState('');

  // Team members editor states (inside Media tab)
  const [memberDrafts, setMemberDrafts] = useState<Record<string, MemberDraft>>(() =>
    buildMemberDrafts(teamMembers)
  );
  const [pendingMemberImages, setPendingMemberImages] = useState<
    Record<string, PendingMediaFile>
  >({});
  const [savingMemberId, setSavingMemberId] = useState<string | null>(null);
  const [memberNoticeMap, setMemberNoticeMap] = useState<Record<string, string>>({});
  const [memberErrorMap, setMemberErrorMap] = useState<Record<string, string>>({});

  // Minigame & comment moderation filter states
  const [minigameFilter, setMinigameFilter] = useState<'all' | MinigameEntryStatus>('all');
  const [commentFilter, setCommentFilter] = useState<'all' | ReviewStatus>('all');

  useEffect(() => {
    setSectionTab(initialSection);
  }, [initialSection]);

  // Sync URL inputs when media updates externally (e.g. from Firestore)
  useEffect(() => {
    setVideoUrlInput(introVideoUrl ?? '');
  }, [introVideoUrl]);

  useEffect(() => {
    setAudioUrlInput(studyAudioUrl ?? '');
  }, [studyAudioUrl]);

  // Sync member drafts when teamMembers changes externally (e.g. cross-tab)
  useEffect(() => {
    setMemberDrafts(buildMemberDrafts(teamMembers));
  }, [teamMembers]);

  useEffect(() => {
    return () => {
      Object.values(pendingImages).forEach((entry) => {
        if (entry) URL.revokeObjectURL(entry.previewUrl);
      });
      Object.values(pendingMemberImages).forEach((entry) => {
        if (entry) URL.revokeObjectURL(entry.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedFacility =
    facilities.find((f) => f.id === selectedFacilityId) ?? facilities[0];

  useEffect(() => {
    setManualInput(String(selectedFacility.occupied));
    setManualError('');
  }, [selectedFacility.id, selectedFacility.occupied]);

  const triggerFeedback = (msg: string) => {
    setStatusFeedback(msg);
    window.setTimeout(() => {
      setStatusFeedback((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onLogin(username, password);
    if (!ok) {
      setLoginError(
        'Sai tài khoản hoặc mật khẩu. Tài khoản kiểm thử là staff_ulis / ulis2026.'
      );
      return;
    }
    setLoginError('');
    setPassword('');
  };

  const handleFillDemo = () => {
    setUsername('staff_ulis');
    setPassword('ulis2026');
    setLoginError('');
  };

  const handleManualUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(manualInput);
    if (manualInput.trim() === '' || Number.isNaN(parsed) || !Number.isInteger(parsed)) {
      setManualError('Vui lòng nhập một số nguyên hợp lệ.');
      return;
    }
    if (parsed < 0 || parsed > selectedFacility.capacity) {
      setManualError(
        `Số lượng khách tại ${selectedFacility.name} phải từ 0 đến ${selectedFacility.capacity}.`
      );
      return;
    }
    setManualError('');
    onSetOccupied(selectedFacility.id, parsed, `Cập nhật thủ công (${parsed} người)`);
    triggerFeedback(
      `Đã đồng bộ ${selectedFacility.name}: ${parsed}/${selectedFacility.capacity} chỗ.`
    );
  };

  const handleConfirmReset = () => {
    onSetOccupied(selectedFacility.id, 0, 'Kiểm kê cuối ca (đặt lại về 0)');
    setConfirmResetOpen(false);
    triggerFeedback(`Đã đặt lại số lượng tại ${selectedFacility.name} về 0.`);
  };

  // --- Facility photo handlers ---
  const handleSelectFacilityImage = (
    facilityId: FacilityId,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageErrorMap((prev) => ({
        ...prev,
        [facilityId]: 'Vui lòng chọn đúng định dạng tệp ảnh (JPG, PNG, WebP).',
      }));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setImageErrorMap((prev) => ({
        ...prev,
        [facilityId]: 'Dung lượng ảnh quá lớn, vui lòng chọn ảnh dưới 15MB.',
      }));
      return;
    }

    setImageErrorMap((prev) => ({ ...prev, [facilityId]: '' }));
    setSavedImageNotice((prev) => ({ ...prev, [facilityId]: '' }));

    setPendingImages((prev) => {
      const old = prev[facilityId];
      if (old) URL.revokeObjectURL(old.previewUrl);
      return {
        ...prev,
        [facilityId]: {
          file,
          previewUrl: URL.createObjectURL(file),
        },
      };
    });
    e.target.value = '';
  };

  const handleSavePhoto = async (facilityId: FacilityId) => {
    const pending = pendingImages[facilityId];
    if (!pending) return;
    setSavingImageId(facilityId);
    setImageErrorMap((prev) => ({ ...prev, [facilityId]: '' }));
    try {
      await onSaveFacilityImage(facilityId, pending.file);
      URL.revokeObjectURL(pending.previewUrl);
      setPendingImages((prev) => {
        const next = { ...prev };
        delete next[facilityId];
        return next;
      });
      setSavedImageNotice((prev) => ({
        ...prev,
        [facilityId]: 'Đã lưu ảnh thành công và cập nhật sang trang Homies.',
      }));
    } catch (err) {
      setImageErrorMap((prev) => ({
        ...prev,
        [facilityId]:
          err instanceof Error
            ? err.message
            : 'Không thể lưu ảnh lên Firebase. Vui lòng thử lại.',
      }));
    } finally {
      setSavingImageId(null);
    }
  };

  const handleCancelPendingPhoto = (facilityId: FacilityId) => {
    setPendingImages((prev) => {
      const old = prev[facilityId];
      if (old) URL.revokeObjectURL(old.previewUrl);
      const next = { ...prev };
      delete next[facilityId];
      return next;
    });
  };

  const handleDeleteSavedPhoto = async (facilityId: FacilityId) => {
    await onResetFacilityImage(facilityId);
    setSavedImageNotice((prev) => ({
      ...prev,
      [facilityId]: 'Đã xóa ảnh, khung hiển thị quay về nền đen mặc định.',
    }));
  };

  // --- Intro video handlers (YouTube URL) ---
  const handleSaveVideo = async () => {
    const trimmed = videoUrlInput.trim();
    if (!trimmed) {
      setVideoError('Vui lòng dán đường dẫn video YouTube.');
      return;
    }
    if (!extractYouTubeVideoId(trimmed)) {
      setVideoError(
        'Link YouTube chưa hợp lệ (hỗ trợ youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/...).'
      );
      return;
    }
    setSavingVideo(true);
    setVideoError('');
    setVideoNotice('');
    try {
      await onSaveIntroVideo(trimmed);
      setVideoNotice('Đã lưu link YouTube giới thiệu và đồng bộ hiển thị ngoài Trang chủ!');
    } catch (err) {
      setVideoError(
        err instanceof Error
          ? err.message
          : 'Không thể lưu link video lên Firebase. Vui lòng thử lại.'
      );
    } finally {
      setSavingVideo(false);
    }
  };

  const handleRemoveSavedVideo = async () => {
    await onClearIntroVideo();
    setVideoUrlInput('');
    setVideoError('');
    setVideoNotice('Đã xóa video giới thiệu, khung video quay về nền đen mặc định.');
  };

  // --- Study ambient audio handlers (YouTube URL) ---
  const handleSaveAudio = async () => {
    const trimmed = audioUrlInput.trim();
    if (!trimmed) {
      setAudioError('Vui lòng dán đường dẫn nhạc YouTube.');
      return;
    }
    if (!extractYouTubeVideoId(trimmed)) {
      setAudioError(
        'Link YouTube chưa hợp lệ (hỗ trợ youtube.com/watch?v=..., youtu.be/..., music.youtube.com/...).'
      );
      return;
    }
    setSavingAudio(true);
    setAudioError('');
    setAudioNotice('');
    try {
      await onSaveStudyAudio(trimmed);
      setAudioNotice(
        'Đã lưu nhạc nền YouTube. Nhấn vào nhân vật sinh viên VNU ở góc dưới để phát nhạc!'
      );
    } catch (err) {
      setAudioError(
        err instanceof Error
          ? err.message
          : 'Không thể lưu link nhạc lên Firebase. Vui lòng thử lại.'
      );
    } finally {
      setSavingAudio(false);
    }
  };

  const handleRemoveSavedAudio = async () => {
    await onClearStudyAudio();
    setAudioUrlInput('');
    setAudioError('');
    setAudioNotice('Đã xóa link nhạc nền YouTube hiện tại.');
  };

  // --- Team member handlers ---
  const handleMemberDraftChange = (
    memberId: string,
    field: keyof MemberDraft,
    value: string
  ) => {
    setMemberDrafts((prev) => ({
      ...prev,
      [memberId]: {
        ...(prev[memberId] ?? { name: '', className: '', faculty: '' }),
        [field]: value,
      },
    }));
    setMemberNoticeMap((prev) => ({ ...prev, [memberId]: '' }));
    setMemberErrorMap((prev) => ({ ...prev, [memberId]: '' }));
  };

  const handleSelectMemberImage = (
    memberId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMemberErrorMap((prev) => ({
        ...prev,
        [memberId]: 'Vui lòng chọn tệp ảnh hợp lệ (JPG, PNG, WebP).',
      }));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setMemberErrorMap((prev) => ({
        ...prev,
        [memberId]: 'Dung lượng ảnh quá lớn (tối đa 15MB).',
      }));
      return;
    }
    setMemberErrorMap((prev) => ({ ...prev, [memberId]: '' }));
    setMemberNoticeMap((prev) => ({ ...prev, [memberId]: '' }));

    setPendingMemberImages((prev) => {
      const old = prev[memberId];
      if (old) URL.revokeObjectURL(old.previewUrl);
      return {
        ...prev,
        [memberId]: {
          file,
          previewUrl: URL.createObjectURL(file),
        },
      };
    });
    e.target.value = '';
  };

  const handleCancelPendingMemberImage = (memberId: string) => {
    setPendingMemberImages((prev) => {
      const old = prev[memberId];
      if (old) URL.revokeObjectURL(old.previewUrl);
      const next = { ...prev };
      delete next[memberId];
      return next;
    });
  };

  const handleSaveMember = async (member: TeamMember) => {
    const draft = memberDrafts[member.id] ?? {
      name: member.name,
      className: member.className,
      faculty: member.faculty,
    };

    if (!draft.name.trim() || !draft.className.trim() || !draft.faculty.trim()) {
      setMemberErrorMap((prev) => ({
        ...prev,
        [member.id]: 'Vui lòng điền đầy đủ Tên, Lớp và Khoa.',
      }));
      return;
    }

    setSavingMemberId(member.id);
    setMemberErrorMap((prev) => ({ ...prev, [member.id]: '' }));
    try {
      onUpdateTeamMember(member.id, draft);

      const pendingImg = pendingMemberImages[member.id];
      if (pendingImg) {
        await onSaveMemberImage(member.id, pendingImg.file);
        URL.revokeObjectURL(pendingImg.previewUrl);
        setPendingMemberImages((prev) => {
          const next = { ...prev };
          delete next[member.id];
          return next;
        });
      }

      setMemberNoticeMap((prev) => ({
        ...prev,
        [member.id]: 'Đã lưu và đồng bộ sang mục Đội Ngũ.',
      }));
    } catch {
      setMemberErrorMap((prev) => ({
        ...prev,
        [member.id]: 'Không thể lưu ảnh thành viên. Vui lòng thử lại.',
      }));
    } finally {
      setSavingMemberId(null);
    }
  };

  const handleDeleteSavedMemberImage = async (memberId: string) => {
    await onClearMemberImage(memberId);
    setMemberNoticeMap((prev) => ({
      ...prev,
      [memberId]: 'Đã xóa ảnh thành viên.',
    }));
  };

  const renderMemberEditorCard = (member: TeamMember, index: number) => {
    const draft = memberDrafts[member.id] ?? {
      name: member.name,
      className: member.className,
      faculty: member.faculty,
    };
    const pendingImg = pendingMemberImages[member.id];
    const displayImgSrc = pendingImg?.previewUrl ?? member.imageUrl;
    const hasCustomImg = Boolean(customMemberImages[member.id]);
    const isSaving = savingMemberId === member.id;
    const notice = memberNoticeMap[member.id];
    const err = memberErrorMap[member.id];
    const hasTextChanges =
      draft.name.trim() !== member.name ||
      draft.className.trim() !== member.className ||
      draft.faculty.trim() !== member.faculty;
    const hasChanges = hasTextChanges || Boolean(pendingImg);
    const inputId = `staff-member-photo-${member.id}`;

    return (
      <article className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl overflow-hidden flex flex-col h-full shadow-[0_2px_10px_rgba(49,86,60,0.05)]">
        {/* Square portrait frame mirroring TeamView */}
        <div className="relative aspect-square w-full bg-black overflow-hidden border-b border-[#A9D88B]/50">
          <SafeImage
            src={displayImgSrc}
            alt={`Ảnh thành viên ${draft.name || index + 1}`}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#31563C]/85 text-[#FFF9E7] text-[11px] font-semibold">
            Thành viên {index + 1}
          </span>
        </div>

        {/* Photo controls + 3 text lines editor */}
        <div className="p-4 flex-1 flex flex-col gap-3">
          <input
            id={inputId}
            type="file"
            accept="image/*"
            onChange={(e) => handleSelectMemberImage(member.id, e)}
            className="hidden"
          />

          <div className="flex items-center gap-2">
            <label
              htmlFor={inputId}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#31563C] bg-[#FFF9E7] hover:bg-[#A9D88B]/30 border border-[#A9D88B] rounded-lg transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#07834D] shrink-0" />
              <span>Đổi ảnh</span>
            </label>

            {pendingImg ? (
              <button
                type="button"
                onClick={() => handleCancelPendingMemberImage(member.id)}
                className="px-2.5 py-1.5 text-xs font-medium text-[#31563C] bg-[#FFF9E7] border border-[#A9D88B] hover:bg-[#A9D88B]/20 rounded-lg cursor-pointer"
              >
                Hủy ảnh
              </button>
            ) : (
              hasCustomImg && (
                <button
                  type="button"
                  onClick={() => handleDeleteSavedMemberImage(member.id)}
                  title="Xóa ảnh thành viên"
                  className="inline-flex items-center justify-center p-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )
            )}
          </div>

          <div className="space-y-2 flex-1">
            <div>
              <label
                htmlFor={`${member.id}-name`}
                className="block text-[11.5px] font-semibold text-[#31563C]/75 mb-0.5"
              >
                Họ và tên
              </label>
              <input
                id={`${member.id}-name`}
                type="text"
                value={draft.name}
                onChange={(e) => handleMemberDraftChange(member.id, 'name', e.target.value)}
                placeholder="Nhập họ và tên"
                className="w-full h-9 px-2.5 rounded-lg border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm font-semibold text-[#31563C] placeholder:text-[#31563C]/40 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
              />
            </div>

            <div>
              <label
                htmlFor={`${member.id}-class`}
                className="block text-[11.5px] font-semibold text-[#31563C]/75 mb-0.5"
              >
                Lớp
              </label>
              <input
                id={`${member.id}-class`}
                type="text"
                value={draft.className}
                onChange={(e) => handleMemberDraftChange(member.id, 'className', e.target.value)}
                placeholder="Nhập tên lớp"
                className="w-full h-9 px-2.5 rounded-lg border border-[#A9D88B] bg-[#FFF9E7]/70 text-[13.5px] font-medium text-[#07834D] placeholder:text-[#31563C]/40 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
              />
            </div>

            <div>
              <label
                htmlFor={`${member.id}-faculty`}
                className="block text-[11.5px] font-semibold text-[#31563C]/75 mb-0.5"
              >
                Khoa
              </label>
              <input
                id={`${member.id}-faculty`}
                type="text"
                value={draft.faculty}
                onChange={(e) => handleMemberDraftChange(member.id, 'faculty', e.target.value)}
                placeholder="VD: Khoa Sư phạm Tiếng Anh"
                className="w-full h-9 px-2.5 rounded-lg border border-[#A9D88B] bg-[#FFF9E7]/70 text-[13px] text-[#31563C] placeholder:text-[#31563C]/40 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!hasChanges || isSaving}
            onClick={() => handleSaveMember(member)}
            className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
              !hasChanges || isSaving
                ? 'bg-[#A9D88B]/25 text-[#31563C]/45 cursor-not-allowed'
                : 'bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] active:scale-95'
            }`}
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            <span>{isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
          </button>

          {err && (
            <p role="alert" className="text-xs text-rose-700 leading-snug">
              {err}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="flex items-center gap-1 text-xs font-medium text-[#07834D] leading-snug"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{notice}</span>
            </p>
          )}
        </div>
      </article>
    );
  };

  // --- LOGIN VIEW ---
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8 pointer-events-auto">
        <div className="bg-[#FFFDF5] border border-[#A9D88B] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_18px_rgba(49,86,60,0.06)]">
          <div className="space-y-1.5 pb-4 border-b border-[#A9D88B]/50">
            <h1 className="text-xl font-extrabold text-[#31563C]">
              Đăng nhập cổng nhân viên trực
            </h1>
            <p className="text-[14px] text-[#31563C]/80 leading-relaxed">
              Dành cho nhân viên trực Homies cập nhật số lượng chỗ ngồi, ảnh cơ sở, video giới
              thiệu trang chủ và thông tin Đội Ngũ.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="staff-username"
                className="block text-sm font-semibold text-[#31563C]"
              >
                Tài khoản nhân viên
              </label>
              <input
                id="staff-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tài khoản"
                className="w-full h-10 px-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/60 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="staff-password"
                className="block text-sm font-semibold text-[#31563C]"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/60 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#31563C]/60 hover:text-[#07834D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-10 text-sm font-semibold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-95 rounded-full transition-[background-color,transform] cursor-pointer"
            >
              Đăng nhập
            </button>
          </form>

          <div className="pt-4 border-t border-[#A9D88B]/50 flex flex-wrap items-center justify-between gap-2 text-[13.5px] text-[#31563C]/85">
            <span>
              Tài khoản dùng thử: <strong className="text-[#31563C]">staff_ulis</strong> /{' '}
              <strong className="text-[#31563C]">ulis2026</strong>
            </span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-[#07834D] font-bold hover:underline underline-offset-4 cursor-pointer"
            >
              Điền sẵn
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED STAFF WORKSPACE ---
  const available = selectedFacility.capacity - selectedFacility.occupied;
  const rate = getOccupancyRate(selectedFacility.occupied, selectedFacility.capacity);
  const level = getOccupancyLevel(selectedFacility.occupied, selectedFacility.capacity);
  const meta = getOccupancyMeta(level);
  const atMin = selectedFacility.occupied <= 0;
  const atMax = selectedFacility.occupied >= selectedFacility.capacity;

  const selectedPendingImg = pendingImages[selectedFacility.id];
  const selectedDisplayImgSrc = selectedPendingImg?.previewUrl ?? selectedFacility.imageUrl;
  const selectedHasCustomImg = Boolean(customFacilityImages[selectedFacility.id]);
  const selectedSavingImg = savingImageId === selectedFacility.id;
  const selectedImgNotice = savedImageNotice[selectedFacility.id];
  const selectedImgError = imageErrorMap[selectedFacility.id];
  const selectedImgInputId = `staff-facility-photo-${selectedFacility.id}`;

  const draftVideoId = extractYouTubeVideoId(videoUrlInput);
  const savedVideoId = extractYouTubeVideoId(introVideoUrl);
  const previewVideoId = draftVideoId ?? savedVideoId;

  const draftAudioId = extractYouTubeVideoId(audioUrlInput);
  const savedAudioId = extractYouTubeVideoId(studyAudioUrl);
  const previewAudioId = draftAudioId ?? savedAudioId;
  const displayAudioLabel = studyAudioName || studyAudioUrl;

  const topRowMembers = teamMembers.slice(0, 4);
  const bottomRowMembers = teamMembers.slice(4);

  const pendingMinigameCount = minigameEntries.filter((e) => e.status === 'pending').length;
  const approvedMinigameCount = minigameEntries.filter((e) => e.status === 'approved').length;
  const rejectedMinigameCount = minigameEntries.filter((e) => e.status === 'rejected').length;
  const filteredMinigameEntries =
    minigameFilter === 'all'
      ? minigameEntries
      : minigameEntries.filter((e) => e.status === minigameFilter);

  const pendingCommentCount = reviews.filter((r) => r.status === 'pending').length;
  const approvedCommentCount = reviews.filter((r) => r.status === 'approved').length;
  const rejectedCommentCount = reviews.filter((r) => r.status === 'rejected').length;
  const filteredComments =
    commentFilter === 'all' ? reviews : reviews.filter((r) => r.status === commentFilter);

  const getFacilityNameById = (id: FacilityId) =>
    facilities.find((f) => f.id === id)?.name ?? id;

  const quickNavAction =
    sectionTab === 'media'
      ? { label: 'Xem Trang chủ', handler: onSwitchToHome }
      : sectionTab === 'minigame'
        ? { label: 'Xem Sự kiện sắp tới', handler: onSwitchToEvents }
        : { label: 'Xem trang Homies', handler: onSwitchToGuest };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6 space-y-7 pointer-events-auto">
      {/* Staff Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#A9D88B]/70">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#31563C]">
            Quản lý hệ thống Homies (Quản trị viên)
          </h1>
          <p className="mt-1 text-[14px] text-[#31563C]/80">
            Tài khoản đang trực: <strong className="text-[#07834D]">staff_ulis</strong> · Dữ liệu
            chỗ ngồi, ảnh cơ sở, media và bài dự thi minigame được đồng bộ trực tiếp sang giao diện
            sinh viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={quickNavAction.handler}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#07834D] bg-[#FFFDF5] border border-[#A9D88B] hover:bg-[#A9D88B]/25 active:scale-95 rounded-full transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{quickNavAction.label}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#31563C] bg-[#FFFDF5] border border-[#A9D88B] hover:text-rose-700 hover:border-rose-300 active:scale-95 rounded-full transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Staff Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Mục quản lý nhân viên"
        className="flex flex-wrap items-center gap-2.5 pb-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'facilities'}
          onClick={() => setSectionTab('facilities')}
          className={`px-5 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
            sectionTab === 'facilities'
              ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
              : 'bg-[#FFFDF5] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
          }`}
        >
          Quản lý cơ sở Homies
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'media'}
          onClick={() => setSectionTab('media')}
          className={`px-5 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
            sectionTab === 'media'
              ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
              : 'bg-[#FFFDF5] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
          }`}
        >
          Quản lý nội dung
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'minigame'}
          onClick={() => setSectionTab('minigame')}
          className={`inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
            sectionTab === 'minigame'
              ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
              : 'bg-[#FFFDF5] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
          }`}
        >
          <span>Quản lý minigame</span>
          {pendingMinigameCount > 0 && (
            <span
              className={`px-2 py-0.5 text-[11px] font-bold rounded-full tabular-nums ${
                sectionTab === 'minigame'
                  ? 'bg-[#FFF9E7] text-[#07834D]'
                  : 'bg-[#07834D] text-[#FFF9E7]'
              }`}
            >
              {pendingMinigameCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'comments'}
          onClick={() => setSectionTab('comments')}
          className={`inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
            sectionTab === 'comments'
              ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
              : 'bg-[#FFFDF5] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
          }`}
        >
          <span>Quản lý bình luận</span>
          {pendingCommentCount > 0 && (
            <span
              className={`px-2 py-0.5 text-[11px] font-bold rounded-full tabular-nums ${
                sectionTab === 'comments'
                  ? 'bg-[#FFF9E7] text-[#07834D]'
                  : 'bg-[#07834D] text-[#FFF9E7]'
              }`}
            >
              {pendingCommentCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: PER-HOMIES MANAGEMENT */}
      {sectionTab === 'facilities' && (
        <div className="space-y-6">
          <section aria-label="Chọn cơ sở Homies đang trực" className="space-y-2.5">
            <p className="text-[14.5px] font-medium text-[#31563C]">
              Chọn cơ sở Homies cần điều chỉnh số chỗ ngồi và hình ảnh:
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {facilities.map((facility) => {
                const isSelected = facility.id === selectedFacility.id;
                return (
                  <button
                    key={facility.id}
                    type="button"
                    onClick={() => setSelectedFacilityId(facility.id)}
                    className={`text-left p-4 rounded-2xl border transition-colors active:scale-[0.98] cursor-pointer ${
                      isSelected
                        ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
                        : 'bg-[#FFFDF5] border-[#A9D88B] text-[#31563C] hover:border-[#07834D]'
                    }`}
                  >
                    <p className="text-sm font-bold truncate">{facility.name}</p>
                    <p
                      className={`mt-0.5 text-[13px] truncate ${
                        isSelected ? 'text-[#FFF9E7]/85' : 'text-[#31563C]/70'
                      }`}
                    >
                      {facility.location}
                    </p>
                    <p
                      className={`mt-2 text-xs font-semibold tabular-nums ${
                        isSelected ? 'text-[#A9D88B]' : 'text-[#07834D]'
                      }`}
                    >
                      {facility.occupied} / {facility.capacity} đang sử dụng
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Metrics & Large -1 / +1 Buttons */}
            <section className="lg:col-span-7 bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(49,86,60,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#A9D88B]/40">
                <div>
                  <h2 className="text-lg font-extrabold text-[#31563C]">
                    {selectedFacility.name}
                  </h2>
                  <p className="text-[13.5px] text-[#31563C]/75 mt-0.5 tabular-nums">
                    Cập nhật gần nhất: {formatTimeToday(selectedFacility.lastUpdatedIso)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold ${meta.bgTint} ${meta.textColor} ${meta.borderTint}`}
                >
                  {meta.label} ({rate}%)
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#FFF9E7] border border-[#A9D88B]/60">
                  <p className="text-xs font-medium text-[#31563C]/75">Tổng sức chứa</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[#31563C] tabular-nums">
                    {selectedFacility.capacity}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFF9E7] border border-[#A9D88B]/60">
                  <p className="text-xs font-medium text-[#31563C]/75">Đang sử dụng</p>
                  <p className="mt-0.5 text-xl font-extrabold text-[#07834D] tabular-nums">
                    {selectedFacility.occupied}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFF9E7] border border-[#A9D88B]/60">
                  <p className="text-xs font-medium text-[#31563C]/75">Còn trống</p>
                  <p className={`mt-0.5 text-xl font-extrabold tabular-nums ${meta.availableColor}`}>
                    {available}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFF9E7] border border-[#A9D88B]/60">
                  <p className="text-xs font-medium text-[#31563C]/75">Mức độ</p>
                  <p className={`mt-1 text-sm font-bold leading-snug ${meta.textColor}`}>
                    {meta.label}
                  </p>
                </div>
              </div>

              <div className="h-2.5 w-full bg-[#A9D88B]/35 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${meta.barColor}`}
                  style={{ transform: `scaleX(${rate / 100})` }}
                />
              </div>

              <div className="pt-1 space-y-3">
                <p className="text-sm font-medium text-[#31563C]">
                  Thao tác nhanh khi có sinh viên ra vào:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    disabled={atMin}
                    onClick={() => {
                      onAdjustOccupied(selectedFacility.id, -1);
                      triggerFeedback('Đã cập nhật -1 khách rời đi.');
                    }}
                    className={`min-h-[78px] px-4 py-3.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 cursor-pointer ${
                      atMin
                        ? 'bg-[#FFF9E7]/50 border-[#A9D88B]/40 text-[#31563C]/40 cursor-not-allowed'
                        : 'bg-[#FFF9E7] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 text-lg font-extrabold">
                      <Minus className="w-5 h-5" />1
                    </span>
                    <span className="text-sm font-semibold">Khách rời đi</span>
                  </button>

                  <button
                    type="button"
                    disabled={atMax}
                    onClick={() => {
                      onAdjustOccupied(selectedFacility.id, 1);
                      triggerFeedback('Đã cập nhật +1 khách vào ngồi.');
                    }}
                    className={`min-h-[78px] px-4 py-3.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 cursor-pointer ${
                      atMax
                        ? 'bg-[#A9D88B]/25 border-[#A9D88B]/40 text-[#31563C]/40 cursor-not-allowed'
                        : 'bg-[#07834D] border-[#07834D] text-[#FFF9E7] hover:bg-[#056B3E]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 text-lg font-extrabold">
                      <Plus className="w-5 h-5" />1
                    </span>
                    <span className="text-sm font-semibold">Khách vào ngồi</span>
                  </button>
                </div>

                {atMin && (
                  <p className="text-xs text-[#31563C]/70">
                    Số lượng hiện đang ở mức thấp nhất (0 chỗ).
                  </p>
                )}
                {atMax && (
                  <p className="text-xs font-medium text-rose-700">
                    Cơ sở đã đạt sức chứa tối đa ({selectedFacility.capacity} chỗ).
                  </p>
                )}
                {statusFeedback && (
                  <div
                    role="status"
                    className="flex items-center gap-2 text-sm font-medium text-[#31563C] bg-[#A9D88B]/30 border border-[#A9D88B] rounded-xl px-3.5 py-2"
                  >
                    <Check className="w-4 h-4 text-[#07834D] shrink-0" />
                    <span>{statusFeedback}</span>
                  </div>
                )}
              </div>
            </section>

            {/* Right: Peak-Hour Override + Per-Homies Image Customization */}
            <section className="lg:col-span-5 space-y-5">
              <form
                onSubmit={handleManualUpdate}
                className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(49,86,60,0.04)]"
              >
                <div>
                  <h3 className="text-base font-bold text-[#31563C]">
                    Cập nhật nhanh giờ cao điểm
                  </h3>
                  <p className="text-[13.5px] text-[#31563C]/80 mt-1 leading-relaxed">
                    Nhập trực tiếp số lượng khách thực tế đang có mặt tại {selectedFacility.name}.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-occupied-input"
                    className="block text-xs font-semibold text-[#31563C]"
                  >
                    Số lượng khách thực tế (từ 0 đến {selectedFacility.capacity})
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <input
                      id="manual-occupied-input"
                      type="number"
                      min={0}
                      max={selectedFacility.capacity}
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      className="flex-1 h-10 px-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-base font-bold text-[#31563C] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 text-sm font-semibold text-[#FFF9E7] bg-[#07834D] hover:bg-[#056B3E] active:scale-95 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cập nhật số liệu
                    </button>
                  </div>
                </div>

                {manualError && (
                  <p role="alert" className="text-xs font-medium text-rose-700">
                    {manualError}
                  </p>
                )}

                <div className="pt-3 border-t border-[#A9D88B]/40">
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100/80 border border-rose-200 active:scale-95 rounded-full transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Đặt lại về 0 (Kiểm kê cuối ca)</span>
                  </button>
                </div>
              </form>

              {/* Per-Homies Image Customization Card */}
              <div className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(49,86,60,0.04)]">
                <div>
                  <h3 className="text-base font-bold text-[#31563C]">
                    Ảnh hiển thị - {selectedFacility.name}
                  </h3>
                  <p className="text-[13.5px] text-[#31563C]/80 mt-1 leading-relaxed">
                    Chọn ảnh riêng cho {selectedFacility.name}, sau đó bấm Lưu ảnh để hiển thị ở
                    mục Homies.
                  </p>
                </div>

                <div className="aspect-video rounded-xl overflow-hidden border border-[#A9D88B]/70 bg-black">
                  <SafeImage
                    src={selectedDisplayImgSrc}
                    alt={selectedFacility.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                {selectedPendingImg && (
                  <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 break-all">
                    Ảnh mới đã chọn ({selectedPendingImg.file.name}). Bấm Lưu ảnh để lưu lại.
                  </p>
                )}

                <input
                  id={selectedImgInputId}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSelectFacilityImage(selectedFacility.id, e)}
                  className="hidden"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <label
                    htmlFor={selectedImgInputId}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-[#31563C] bg-[#FFF9E7] hover:bg-[#A9D88B]/25 border border-[#A9D88B] rounded-full transition-colors cursor-pointer text-center"
                  >
                    <ImagePlus className="w-4 h-4 text-[#07834D] shrink-0" />
                    <span>Đưa ảnh vào</span>
                  </label>

                  <button
                    type="button"
                    disabled={!selectedPendingImg || selectedSavingImg}
                    onClick={() => handleSavePhoto(selectedFacility.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold rounded-full transition-colors cursor-pointer ${
                      !selectedPendingImg || selectedSavingImg
                        ? 'bg-[#A9D88B]/25 text-[#31563C]/45 cursor-not-allowed'
                        : 'bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] active:scale-95'
                    }`}
                  >
                    <Save className="w-4 h-4 shrink-0" />
                    <span>{selectedSavingImg ? 'Đang lưu...' : 'Lưu ảnh'}</span>
                  </button>
                </div>

                {selectedPendingImg && (
                  <button
                    type="button"
                    onClick={() => handleCancelPendingPhoto(selectedFacility.id)}
                    className="w-full py-1 text-xs font-medium text-[#31563C]/75 hover:text-[#31563C] cursor-pointer"
                  >
                    Hủy ảnh vừa chọn
                  </button>
                )}

                {!selectedPendingImg && selectedHasCustomImg && (
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedPhoto(selectedFacility.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-full transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa ảnh của cơ sở này</span>
                  </button>
                )}

                {selectedImgError && (
                  <p role="alert" className="text-xs font-medium text-rose-700">
                    {selectedImgError}
                  </p>
                )}

                {selectedImgNotice && (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#07834D]"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{selectedImgNotice}</span>
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: MEDIA (INTRO VIDEO + STUDY BACKGROUND MUSIC + 7-MEMBER TEAM EDITOR) */}
      {sectionTab === 'media' && (
        <div className="space-y-8">
          {/* Section A: Homepage Intro Video Manager (YouTube URL) */}
          <section className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(49,86,60,0.04)]">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-[#31563C] flex items-center gap-2">
                <Film className="w-5 h-5 text-[#07834D]" />
                <span>Video giới thiệu Trang chủ (YouTube)</span>
              </h2>
              <p className="text-[14px] text-[#31563C]/80 leading-relaxed">
                Dán đường dẫn (URL) video từ YouTube rồi bấm Lưu video để hiển thị trực tiếp ngoài
                Trang chủ và đồng bộ trên mọi thiết bị.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <div className="aspect-video rounded-xl overflow-hidden border border-[#A9D88B]/70 bg-black">
                  {previewVideoId ? (
                    <iframe
                      key={previewVideoId}
                      src={getYouTubeEmbedUrl(previewVideoId)}
                      title="Xem trước video giới thiệu YouTube"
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
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <div
                      aria-label="Chưa có video giới thiệu"
                      className="w-full h-full bg-black"
                    />
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="staff-intro-video-url"
                    className="block text-sm font-semibold text-[#31563C]"
                  >
                    Link YouTube video giới thiệu
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-[#07834D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="staff-intro-video-url"
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => {
                        setVideoUrlInput(e.target.value);
                        setVideoError('');
                        setVideoNotice('');
                      }}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                    />
                  </div>
                </div>

                {videoUrlInput.trim() && !draftVideoId && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    Đường dẫn chưa đúng định dạng YouTube. Hãy dán link từ youtube.com hoặc
                    youtu.be.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!draftVideoId || savingVideo}
                    onClick={handleSaveVideo}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-full transition-colors cursor-pointer ${
                      !draftVideoId || savingVideo
                        ? 'bg-[#A9D88B]/25 text-[#31563C]/45 cursor-not-allowed'
                        : 'bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] active:scale-95'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingVideo ? 'Đang lưu...' : 'Lưu video'}</span>
                  </button>
                </div>

                {introVideoUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveSavedVideo}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-full transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa video hiện tại</span>
                  </button>
                )}

                {videoError && (
                  <p
                    role="alert"
                    className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2"
                  >
                    {videoError}
                  </p>
                )}

                {videoNotice && (
                  <div
                    role="status"
                    className="flex items-center gap-2 text-sm font-medium text-[#31563C] bg-[#A9D88B]/30 border border-[#A9D88B] rounded-xl px-3.5 py-2"
                  >
                    <Check className="w-4 h-4 text-[#07834D] shrink-0" />
                    <span>{videoNotice}</span>
                  </div>
                )}

                <p className="text-xs text-[#31563C]/70 leading-relaxed">
                  Link YouTube được đồng bộ qua Firebase và tự động hiển thị trên Trang chủ trên mọi
                  thiết bị ngay sau khi bạn bấm Lưu video.
                </p>
              </div>
            </div>
          </section>

          {/* Section B: Study Ambient Music Manager (YouTube URL for bottom-left VNU student character) */}
          <section className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(49,86,60,0.04)]">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-[#31563C] flex items-center gap-2">
                <Music className="w-5 h-5 text-[#07834D]" />
                <span>Nhạc nền góc học tập (YouTube)</span>
              </h2>
              <p className="text-[14px] text-[#31563C]/80 leading-relaxed">
                Dán đường dẫn (URL) nhạc YouTube để phát tự động và tự động phát lại khi người dùng
                nhấn vào hình cô gái sinh viên VNU đang ngồi viết ở góc dưới màn hình.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <div className="rounded-xl border border-[#A9D88B]/70 bg-[#FFF9E7] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#07834D]/15 text-[#07834D] flex items-center justify-center shrink-0">
                      <Music className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#07834D]">
                        {previewAudioId ? 'Bản nhạc YouTube đang chọn' : 'Chưa có link nhạc YouTube'}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-[#31563C] truncate">
                        {previewAudioId
                          ? displayAudioLabel || `https://www.youtube.com/watch?v=${previewAudioId}`
                          : 'Hãy dán đường dẫn YouTube vào ô bên cạnh và bấm Lưu nhạc'}
                      </p>
                    </div>
                  </div>

                  {previewAudioId ? (
                    <div className="aspect-video rounded-xl overflow-hidden border border-[#A9D88B]/70 bg-black">
                      <iframe
                        key={previewAudioId}
                        src={getYouTubeEmbedUrl(previewAudioId)}
                        title="Nghe thử nhạc nền YouTube"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                  ) : (
                    <div className="h-24 rounded-lg bg-[#A9D88B]/20 border border-dashed border-[#A9D88B] flex items-center justify-center text-xs text-[#31563C]/65 px-4 text-center">
                      Khung nghe thử YouTube sẽ xuất hiện ngay sau khi bạn dán đường dẫn hợp lệ
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="staff-study-audio-url"
                    className="block text-sm font-semibold text-[#31563C]"
                  >
                    Link YouTube nhạc học tập
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-[#07834D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="staff-study-audio-url"
                      type="url"
                      value={audioUrlInput}
                      onChange={(e) => {
                        setAudioUrlInput(e.target.value);
                        setAudioError('');
                        setAudioNotice('');
                      }}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#A9D88B] bg-[#FFF9E7]/70 text-sm text-[#31563C] placeholder:text-[#31563C]/45 focus:outline-none focus:ring-2 focus:ring-[#07834D]/25 focus:border-[#07834D]"
                    />
                  </div>
                </div>

                {audioUrlInput.trim() && !draftAudioId && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    Đường dẫn chưa đúng định dạng YouTube. Hãy dán link từ youtube.com hoặc
                    youtu.be.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!draftAudioId || savingAudio}
                    onClick={handleSaveAudio}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-full transition-colors cursor-pointer ${
                      !draftAudioId || savingAudio
                        ? 'bg-[#A9D88B]/25 text-[#31563C]/45 cursor-not-allowed'
                        : 'bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] active:scale-95'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingAudio ? 'Đang lưu...' : 'Lưu nhạc'}</span>
                  </button>
                </div>

                {studyAudioUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveSavedAudio}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-full transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa nhạc hiện tại</span>
                  </button>
                )}

                {audioError && (
                  <p
                    role="alert"
                    className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2"
                  >
                    {audioError}
                  </p>
                )}

                {audioNotice && (
                  <div
                    role="status"
                    className="flex items-center gap-2 text-sm font-medium text-[#31563C] bg-[#A9D88B]/30 border border-[#A9D88B] rounded-xl px-3.5 py-2"
                  >
                    <Check className="w-4 h-4 text-[#07834D] shrink-0" />
                    <span>{audioNotice}</span>
                  </div>
                )}

                <p className="text-xs text-[#31563C]/70 leading-relaxed">
                  Link nhạc YouTube được đồng bộ qua Firebase. Khi sinh viên bấm vào nhân vật góc
                  dưới màn hình, nhạc sẽ tự động phát và lặp lại.
                </p>
              </div>
            </div>
          </section>

          {/* Section C: Team Members Manager (mirrors Đội Ngũ 4+3 layout) */}
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#A9D88B]/70">
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[#31563C] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#07834D]" />
                  <span>Quản lý Thành viên (Đội Ngũ — 7 người)</span>
                </h2>
                <p className="text-[14px] text-[#31563C]/80 leading-relaxed">
                  Chỉnh sửa ảnh đại diện và thông tin 3 dòng (Tên, Lớp, Khoa) cho từng thành viên.
                  Mọi thay đổi khi lưu sẽ cập nhật đồng bộ ngay sang trang Đội Ngũ.
                </p>
              </div>

              <button
                type="button"
                onClick={onSwitchToTeam}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#07834D] bg-[#FFFDF5] border border-[#A9D88B] hover:bg-[#A9D88B]/25 active:scale-95 rounded-full transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>Xem trang Đội Ngũ</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Same 4 + 3 centered grid layout as TeamView */}
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {topRowMembers.map((member, index) => (
                  <div key={member.id} className="h-full">
                    {renderMemberEditorCard(member, index)}
                  </div>
                ))}
              </div>

              {bottomRowMembers.length > 0 && (
                <div className="flex flex-wrap justify-center gap-5">
                  {bottomRowMembers.map((member, index) => (
                    <div
                      key={member.id}
                      className="w-full sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"
                    >
                      {renderMemberEditorCard(member, topRowMembers.length + index)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: MINIGAME SUBMISSIONS MODERATION */}
      {sectionTab === 'minigame' && (
        <section className="space-y-6">
          <div className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(49,86,60,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#A9D88B]/50">
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[#31563C] flex items-center gap-2">
                  <CalendarHeart className="w-5 h-5 text-[#07834D]" />
                  <span>Phê duyệt bài đăng Minigame</span>
                </h2>
                <p className="text-[14px] text-[#31563C]/80 leading-relaxed">
                  Các bài đăng do sinh viên gửi từ mục Sự kiện sắp tới cần được Quản trị viên phê
                  duyệt tại đây trước khi hiển thị công khai cho tất cả mọi người cùng xem.
                </p>
              </div>

              <button
                type="button"
                onClick={onSwitchToEvents}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#07834D] bg-[#FFF9E7] border border-[#A9D88B] hover:bg-[#A9D88B]/25 active:scale-95 rounded-full transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>Xem trang Sự kiện sắp tới</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `Tất cả (${minigameEntries.length})` },
                  { id: 'pending', label: `Chờ duyệt (${pendingMinigameCount})` },
                  { id: 'approved', label: `Đã duyệt (${approvedMinigameCount})` },
                  { id: 'rejected', label: `Từ chối (${rejectedMinigameCount})` },
                ] as { id: 'all' | MinigameEntryStatus; label: string }[]
              ).map((filterItem) => {
                const active = minigameFilter === filterItem.id;
                return (
                  <button
                    key={filterItem.id}
                    type="button"
                    onClick={() => setMinigameFilter(filterItem.id)}
                    className={`px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold rounded-full border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
                        : 'bg-[#FFF9E7] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
                    }`}
                  >
                    {filterItem.label}
                  </button>
                );
              })}
            </div>

            {filteredMinigameEntries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#A9D88B] bg-[#FFF9E7]/60 p-8 text-center text-sm text-[#31563C]/75">
                {minigameEntries.length === 0
                  ? 'Chưa có bài đăng nào được sinh viên gửi tham gia Minigame.'
                  : 'Không có bài đăng nào thuộc trạng thái đang chọn.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMinigameEntries.map((entry) => {
                  const statusBadge =
                    entry.status === 'approved'
                      ? {
                          label: 'Đã duyệt (Công khai)',
                          cls: 'bg-[#A9D88B]/35 text-[#07834D] border-[#A9D88B]',
                        }
                      : entry.status === 'rejected'
                        ? {
                            label: 'Đã từ chối / Ẩn',
                            cls: 'bg-rose-50 text-rose-700 border-rose-200',
                          }
                        : {
                            label: 'Chờ phê duyệt',
                            cls: 'bg-amber-50 text-amber-800 border-amber-200',
                          };

                  return (
                    <article
                      key={entry.id}
                      className="bg-[#FFF9E7]/70 border border-[#A9D88B]/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#31563C] truncate">
                              {entry.fullName}
                            </h3>
                            <p className="text-xs sm:text-[13px] font-semibold text-[#07834D] mt-0.5">
                              {entry.className} · {entry.faculty}
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${statusBadge.cls}`}
                          >
                            {entry.status === 'pending' && <Clock className="w-3 h-3" />}
                            {entry.status === 'approved' && <Check className="w-3 h-3" />}
                            {entry.status === 'rejected' && <XCircle className="w-3 h-3" />}
                            <span>{statusBadge.label}</span>
                          </span>
                        </div>

                        <div className="text-xs text-[#31563C]/70">
                          Gửi lúc: {formatRelativeReviewTime(entry.submittedAtIso)}
                        </div>

                        <a
                          href={entry.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 w-full rounded-xl bg-[#FFFDF5] border border-[#A9D88B]/70 text-xs sm:text-[13px] font-semibold text-[#07834D] hover:underline underline-offset-4 break-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{entry.postUrl}</span>
                        </a>
                      </div>

                      <div className="pt-3 border-t border-[#A9D88B]/40 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={entry.status === 'approved'}
                          onClick={() => onUpdateMinigameStatus(entry.id, 'approved')}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                            entry.status === 'approved'
                              ? 'bg-[#A9D88B]/30 text-[#07834D]/60 cursor-not-allowed'
                              : 'bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] active:scale-95'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Phê duyệt</span>
                        </button>

                        <button
                          type="button"
                          disabled={entry.status === 'rejected'}
                          onClick={() => onUpdateMinigameStatus(entry.id, 'rejected')}
                          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
                            entry.status === 'rejected'
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : 'bg-[#FFFDF5] border-amber-300 text-amber-800 hover:bg-amber-50 active:scale-95'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Từ chối</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteMinigameEntry(entry.id)}
                          aria-label={`Xóa bài đăng của ${entry.fullName}`}
                          className="inline-flex items-center justify-center p-2 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-full transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: COMMENT & REVIEW MODERATION */}
      {sectionTab === 'comments' && (
        <section className="space-y-6">
          <div className="bg-[#FFFDF5] border border-[#A9D88B]/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(49,86,60,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#A9D88B]/50">
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[#31563C] flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#07834D]" />
                  <span>Kiểm duyệt &amp; phê duyệt đánh giá Homies</span>
                </h2>
                <p className="text-[14px] text-[#31563C]/80 leading-relaxed">
                  Mọi đánh giá và bình luận mới do sinh viên gửi cần được Quản trị viên phê duyệt
                  tại đây trước khi xuất hiện công khai tại trang Tra cứu chỗ ngồi Homies.
                </p>
              </div>

              <button
                type="button"
                onClick={onSwitchToGuest}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#07834D] bg-[#FFF9E7] border border-[#A9D88B] hover:bg-[#A9D88B]/25 active:scale-95 rounded-full transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>Xem trang Homies</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `Tất cả (${reviews.length})` },
                  { id: 'pending', label: `Chờ duyệt (${pendingCommentCount})` },
                  { id: 'approved', label: `Đã duyệt (${approvedCommentCount})` },
                  { id: 'rejected', label: `Từ chối (${rejectedCommentCount})` },
                ] as { id: 'all' | ReviewStatus; label: string }[]
              ).map((filterItem) => {
                const active = commentFilter === filterItem.id;
                return (
                  <button
                    key={filterItem.id}
                    type="button"
                    onClick={() => setCommentFilter(filterItem.id)}
                    className={`px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold rounded-full border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#07834D] border-[#07834D] text-[#FFF9E7]'
                        : 'bg-[#FFF9E7] border-[#A9D88B] text-[#31563C] hover:bg-[#A9D88B]/25'
                    }`}
                  >
                    {filterItem.label}
                  </button>
                );
              })}
            </div>

            {filteredComments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#A9D88B] bg-[#FFF9E7]/60 p-8 text-center text-sm text-[#31563C]/75">
                {reviews.length === 0
                  ? 'Chưa có đánh giá hoặc bình luận nào từ sinh viên.'
                  : 'Không có bình luận nào thuộc trạng thái đang chọn.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredComments.map((review) => {
                  const statusBadge =
                    review.status === 'approved'
                      ? {
                          label: 'Đã duyệt (Công khai)',
                          cls: 'bg-[#A9D88B]/35 text-[#07834D] border-[#A9D88B]',
                        }
                      : review.status === 'rejected'
                        ? {
                            label: 'Đã từ chối / Ẩn',
                            cls: 'bg-rose-50 text-rose-700 border-rose-200',
                          }
                        : {
                            label: 'Chờ phê duyệt',
                            cls: 'bg-amber-50 text-amber-800 border-amber-200',
                          };

                  return (
                    <article
                      key={review.id}
                      className="bg-[#FFF9E7]/70 border border-[#A9D88B]/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#31563C] truncate">
                              {review.authorName}
                            </h3>
                            <p className="text-xs sm:text-[13px] text-[#31563C]/75 mt-0.5">
                              <span className="font-semibold text-[#07834D]">
                                {getFacilityNameById(review.facilityId)}
                              </span>
                              {' · '}
                              <span>{formatRelativeReviewTime(review.createdAtIso)}</span>
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${statusBadge.cls}`}
                          >
                            {review.status === 'pending' && <Clock className="w-3 h-3" />}
                            {review.status === 'approved' && <Check className="w-3 h-3" />}
                            {review.status === 'rejected' && <XCircle className="w-3 h-3" />}
                            <span>{statusBadge.label}</span>
                          </span>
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
                          <span className="ml-1.5 text-xs font-semibold text-[#31563C]/80 tabular-nums">
                            {review.rating}/5 sao
                          </span>
                        </div>

                        <p className="text-sm text-[#31563C]/90 leading-relaxed bg-[#FFFDF5] border border-[#A9D88B]/50 rounded-xl p-3">
                          {review.comment}
                        </p>

                        {review.imageDataUrl && (
                          <div className="rounded-xl overflow-hidden border border-[#A9D88B]/70 bg-black">
                            <img
                              src={review.imageDataUrl}
                              alt={`Ảnh đính kèm từ ${review.authorName}`}
                              className="w-full h-36 object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#A9D88B]/40 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={review.status === 'approved'}
                          onClick={() => onUpdateReviewStatus(review.id, 'approved')}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                            review.status === 'approved'
                              ? 'bg-[#A9D88B]/30 text-[#07834D]/60 cursor-not-allowed'
                              : 'bg-[#07834D] hover:bg-[#056B3E] text-[#FFF9E7] active:scale-95'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Phê duyệt</span>
                        </button>

                        <button
                          type="button"
                          disabled={review.status === 'rejected'}
                          onClick={() => onUpdateReviewStatus(review.id, 'rejected')}
                          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
                            review.status === 'rejected'
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : 'bg-[#FFFDF5] border-amber-300 text-amber-800 hover:bg-amber-50 active:scale-95'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Từ chối</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteReview(review.id)}
                          aria-label={`Xóa bình luận của ${review.authorName}`}
                          className="inline-flex items-center justify-center p-2 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-full transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Confirmation Modal for Reset to 0 */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-[#31563C]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="bg-[#FFFDF5] border border-[#A9D88B] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 id="reset-dialog-title" className="text-base font-bold text-[#31563C]">
                  Xác nhận đặt lại số lượng về 0?
                </h3>
                <p className="mt-1 text-sm text-[#31563C]/80 leading-relaxed">
                  Số khách đang sử dụng tại{' '}
                  <strong className="text-[#31563C]">{selectedFacility.name}</strong> sẽ chuyển từ{' '}
                  <strong className="tabular-nums">{selectedFacility.occupied}</strong> về{' '}
                  <strong className="tabular-nums">0</strong> để kiểm kê cuối ca.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-[#31563C] bg-[#FFF9E7] border border-[#A9D88B] hover:bg-[#A9D88B]/20 rounded-full cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-full cursor-pointer"
              >
                Xác nhận đặt về 0
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
