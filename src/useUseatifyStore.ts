import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  INITIAL_FACILITIES,
  INITIAL_REVIEWS,
  INITIAL_TEAM_MEMBERS,
} from '../data/initialData';
import { db } from '../firebase';
import {
  FacilityId,
  HomiesFacility,
  MinigameEntry,
  MinigameEntryStatus,
  OccupancyLevel,
  ReviewStatus,
  StaffAuditEntry,
  StudentReview,
  TeamMember,
} from '../types';
import {
  compressImageToDataUrl,
  tryDeleteFromStorage,
  uploadImageWithSyncFallback,
} from '../utils/firebaseMedia';
import { normalizeYouTubeUrl } from '../utils/youtube';

const STORAGE_KEYS = {
  facilities: 'useatify_ulis_facilities_v2',
  reviews: 'useatify_ulis_reviews_v2',
  teamMembers: 'useatify_ulis_team_members_v1',
  staffAuth: 'useatify_ulis_staff_auth_v2',
  auditLog: 'useatify_ulis_staff_audit_v2',
  studyAudioName: 'useatify_ulis_study_audio_name_v1',
  minigameEntries: 'useatify_ulis_minigame_entries_v1',
};

export function getOccupancyRate(occupied: number, capacity: number): number {
  if (capacity <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((occupied / capacity) * 100)));
}

export function getOccupancyLevel(occupied: number, capacity: number): OccupancyLevel {
  const rate = getOccupancyRate(occupied, capacity);
  if (rate < 50) return 'low';
  if (rate <= 85) return 'medium';
  return 'high';
}

export function getOccupancyMeta(level: OccupancyLevel): {
  label: string;
  barColor: string;
  textColor: string;
  bgTint: string;
  borderTint: string;
  availableColor: string;
} {
  switch (level) {
    case 'low':
      return {
        label: 'Thoáng chỗ',
        barColor: 'bg-[#07834D]',
        textColor: 'text-[#07834D]',
        bgTint: 'bg-[#A9D88B]/30',
        borderTint: 'border-[#A9D88B]',
        availableColor: 'text-[#07834D]',
      };
    case 'medium':
      return {
        label: 'Khá đông',
        barColor: 'bg-amber-500',
        textColor: 'text-amber-800',
        bgTint: 'bg-amber-100/70',
        borderTint: 'border-amber-300',
        availableColor: 'text-amber-700',
      };
    case 'high':
      return {
        label: 'Sắp đầy / Quá tải',
        barColor: 'bg-rose-600',
        textColor: 'text-rose-800',
        bgTint: 'bg-rose-100/70',
        borderTint: 'border-rose-300',
        availableColor: 'text-rose-700',
      };
  }
}

export function isFacilityOpenNow(facility: HomiesFacility, now: Date = new Date()): boolean {
  const day = now.getDay();
  if (!facility.schedule.daysOpen.includes(day)) {
    return false;
  }
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const openMins = facility.schedule.openHour * 60 + facility.schedule.openMinute;
  const closeMins = facility.schedule.closeHour * 60 + facility.schedule.closeMinute;
  return currentMins >= openMins && currentMins < closeMins;
}

export function formatTimeToday(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '--:--:-- hôm nay';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} hôm nay`;
}

export function formatRelativeReviewTime(isoString: string): string {
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Vừa xong';
  if (diffMins < 60) return `${diffMins} phút trước`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  return date.toLocaleDateString('vi-VN');
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mergeStoredFacilities(stored: HomiesFacility[] | null): HomiesFacility[] {
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    return INITIAL_FACILITIES;
  }
  return INITIAL_FACILITIES.map((seed) => {
    const match = stored.find((item) => item.id === seed.id);
    if (!match) return seed;
    const clampedOccupied = Math.max(0, Math.min(seed.capacity, Number(match.occupied) || 0));
    return {
      ...seed,
      occupied: clampedOccupied,
      lastUpdatedIso: match.lastUpdatedIso || seed.lastUpdatedIso,
      imageUrl: typeof match.imageUrl === 'string' ? match.imageUrl : seed.imageUrl,
    };
  });
}

function mergeStoredTeamMembers(stored: TeamMember[] | null): TeamMember[] {
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    return INITIAL_TEAM_MEMBERS;
  }
  return INITIAL_TEAM_MEMBERS.map((seed) => {
    const match = stored.find((item) => item.id === seed.id);
    if (!match) return seed;
    return {
      ...seed,
      name: typeof match.name === 'string' ? match.name : seed.name,
      className: typeof match.className === 'string' ? match.className : seed.className,
      faculty: typeof match.faculty === 'string' ? match.faculty : seed.faculty,
      imageUrl: typeof match.imageUrl === 'string' ? match.imageUrl : seed.imageUrl,
    };
  });
}

function mergeStoredMinigameEntries(stored: MinigameEntry[] | null): MinigameEntry[] {
  if (!stored || !Array.isArray(stored)) return [];
  return stored.map((entry) => ({
    ...entry,
    status:
      entry.status === 'approved' || entry.status === 'rejected' || entry.status === 'pending'
        ? entry.status
        : 'pending',
  }));
}

function mergeStoredReviews(stored: StudentReview[] | null): StudentReview[] {
  if (!stored || !Array.isArray(stored)) return INITIAL_REVIEWS;
  const seedIds = new Set(INITIAL_REVIEWS.map((r) => r.id));
  return stored.map((review) => ({
    ...review,
    status:
      review.status === 'approved' || review.status === 'rejected' || review.status === 'pending'
        ? review.status
        : seedIds.has(review.id)
          ? 'approved'
          : 'pending',
  }));
}

export function useUseatifyStore() {
  const [baseFacilities, setBaseFacilities] = useState<HomiesFacility[]>(() => {
    const stored = loadFromStorage<HomiesFacility[] | null>(STORAGE_KEYS.facilities, null);
    return mergeStoredFacilities(stored);
  });

  const [baseTeamMembers, setBaseTeamMembers] = useState<TeamMember[]>(() => {
    const stored = loadFromStorage<TeamMember[] | null>(STORAGE_KEYS.teamMembers, null);
    return mergeStoredTeamMembers(stored);
  });

  const [reviews, setReviews] = useState<StudentReview[]>(() => {
    const stored = loadFromStorage<StudentReview[] | null>(STORAGE_KEYS.reviews, null);
    return mergeStoredReviews(stored);
  });

  const [minigameEntries, setMinigameEntries] = useState<MinigameEntry[]>(() => {
    const stored = loadFromStorage<MinigameEntry[] | null>(STORAGE_KEYS.minigameEntries, null);
    return mergeStoredMinigameEntries(stored);
  });

  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.staffAuth, false)
  );

  const [auditLog, setAuditLog] = useState<StaffAuditEntry[]>(() =>
    loadFromStorage<StaffAuditEntry[]>(STORAGE_KEYS.auditLog, [])
  );

  const [introVideoUrl, setIntroVideoUrl] = useState<string | null>(null);
  const [studyAudioUrl, setStudyAudioUrl] = useState<string | null>(null);
  const [studyAudioName, setStudyAudioName] = useState<string>(() =>
    loadFromStorage<string>(STORAGE_KEYS.studyAudioName, '')
  );

  const seededRef = useRef({
    facilities: false,
    teamMembers: false,
    reviews: false,
  });

  // Subscribe to Firestore real-time updates across all devices
  useEffect(() => {
    // 1. Facilities real-time listener
    const unsubscribeFacilities = onSnapshot(
      collection(db, 'facilities'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededRef.current.facilities) {
            seededRef.current.facilities = true;
            void Promise.all(
              INITIAL_FACILITIES.map((fac) =>
                setDoc(
                  doc(db, 'facilities', fac.id),
                  {
                    occupied: fac.occupied,
                    lastUpdatedIso: fac.lastUpdatedIso,
                    imageUrl: fac.imageUrl,
                  },
                  { merge: true }
                )
              )
            ).catch((err) => console.error('Seed facilities error:', err));
          }
          return;
        }

        const remoteDocs: HomiesFacility[] = INITIAL_FACILITIES.map((seed) => {
          const docSnap = snapshot.docs.find((d) => d.id === seed.id);
          if (!docSnap) return seed;
          const data = docSnap.data();
          const occupiedNum =
            typeof data.occupied === 'number' ? data.occupied : seed.occupied;
          return {
            ...seed,
            occupied: Math.max(0, Math.min(seed.capacity, occupiedNum)),
            lastUpdatedIso:
              typeof data.lastUpdatedIso === 'string'
                ? data.lastUpdatedIso
                : seed.lastUpdatedIso,
            imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : seed.imageUrl,
          };
        });
        setBaseFacilities(remoteDocs);
      },
      (err) => {
        console.error('Firestore facilities listener error:', err);
      }
    );

    // 2. Team members real-time listener
    const unsubscribeTeam = onSnapshot(
      collection(db, 'teamMembers'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededRef.current.teamMembers) {
            seededRef.current.teamMembers = true;
            void Promise.all(
              INITIAL_TEAM_MEMBERS.map((member) =>
                setDoc(
                  doc(db, 'teamMembers', member.id),
                  {
                    name: member.name,
                    className: member.className,
                    faculty: member.faculty,
                    imageUrl: member.imageUrl,
                  },
                  { merge: true }
                )
              )
            ).catch((err) => console.error('Seed teamMembers error:', err));
          }
          return;
        }

        const remoteMembers: TeamMember[] = INITIAL_TEAM_MEMBERS.map((seed) => {
          const docSnap = snapshot.docs.find((d) => d.id === seed.id);
          if (!docSnap) return seed;
          const data = docSnap.data();
          return {
            ...seed,
            name: typeof data.name === 'string' ? data.name : seed.name,
            className: typeof data.className === 'string' ? data.className : seed.className,
            faculty: typeof data.faculty === 'string' ? data.faculty : seed.faculty,
            imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : seed.imageUrl,
          };
        });
        setBaseTeamMembers(remoteMembers);
      },
      (err) => {
        console.error('Firestore teamMembers listener error:', err);
      }
    );

    // 3. Reviews real-time listener
    const reviewsQuery = query(
      collection(db, 'reviews'),
      orderBy('createdAtIso', 'desc'),
      limit(200)
    );
    const unsubscribeReviews = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededRef.current.reviews) {
            seededRef.current.reviews = true;
            void (async () => {
              try {
                const seedMetaSnap = await getDoc(doc(db, 'siteMeta', 'seed'));
                if (!seedMetaSnap.exists() || !seedMetaSnap.data()?.reviewsSeeded) {
                  await Promise.all(
                    INITIAL_REVIEWS.map((rev) =>
                      setDoc(doc(db, 'reviews', rev.id), {
                        facilityId: rev.facilityId,
                        authorName: rev.authorName,
                        isAnonymous: rev.isAnonymous,
                        rating: rev.rating,
                        comment: rev.comment,
                        status: rev.status,
                        createdAtIso: rev.createdAtIso,
                      })
                    )
                  );
                  await setDoc(
                    doc(db, 'siteMeta', 'seed'),
                    { reviewsSeeded: true },
                    { merge: true }
                  );
                  return;
                }
              } catch (err) {
                console.error('Seed reviews error:', err);
              }
              setReviews([]);
            })();
          } else {
            setReviews([]);
          }
          return;
        }

        const remoteReviews: StudentReview[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            facilityId: (data.facilityId as FacilityId) || 'da-nang',
            authorName:
              typeof data.authorName === 'string' ? data.authorName : 'Sinh viên ULIS',
            isAnonymous: Boolean(data.isAnonymous),
            rating: typeof data.rating === 'number' ? data.rating : 5,
            comment: typeof data.comment === 'string' ? data.comment : '',
            imageDataUrl:
              typeof data.imageDataUrl === 'string' && data.imageDataUrl.length > 0
                ? data.imageDataUrl
                : undefined,
            status:
              data.status === 'approved' ||
              data.status === 'rejected' ||
              data.status === 'pending'
                ? data.status
                : 'pending',
            createdAtIso:
              typeof data.createdAtIso === 'string'
                ? data.createdAtIso
                : new Date().toISOString(),
          };
        });
        setReviews(remoteReviews);
      },
      (err) => {
        console.error('Firestore reviews listener error:', err);
      }
    );

    // 4. Minigame entries real-time listener
    const minigameQuery = query(
      collection(db, 'minigameEntries'),
      orderBy('submittedAtIso', 'desc'),
      limit(200)
    );
    const unsubscribeMinigame = onSnapshot(
      minigameQuery,
      (snapshot) => {
        const remoteEntries: MinigameEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            fullName: typeof data.fullName === 'string' ? data.fullName : '',
            className: typeof data.className === 'string' ? data.className : '',
            faculty: typeof data.faculty === 'string' ? data.faculty : '',
            postUrl: typeof data.postUrl === 'string' ? data.postUrl : '',
            status:
              data.status === 'approved' ||
              data.status === 'rejected' ||
              data.status === 'pending'
                ? data.status
                : 'pending',
            submittedAtIso:
              typeof data.submittedAtIso === 'string'
                ? data.submittedAtIso
                : new Date().toISOString(),
          };
        });
        setMinigameEntries(remoteEntries);
      },
      (err) => {
        console.error('Firestore minigameEntries listener error:', err);
      }
    );

    // 5. Site media (homepage intro video + study ambient audio) listener
    const unsubscribeSiteMedia = onSnapshot(
      doc(db, 'siteMedia', 'main'),
      (docSnap) => {
        if (!docSnap.exists()) {
          setIntroVideoUrl(null);
          setStudyAudioUrl(null);
          setStudyAudioName('');
          return;
        }
        const data = docSnap.data();
        setIntroVideoUrl(
          typeof data.introVideoUrl === 'string' && data.introVideoUrl.length > 0
            ? data.introVideoUrl
            : null
        );
        setStudyAudioUrl(
          typeof data.studyAudioUrl === 'string' && data.studyAudioUrl.length > 0
            ? data.studyAudioUrl
            : null
        );
        setStudyAudioName(
          typeof data.studyAudioName === 'string' ? data.studyAudioName : ''
        );
      },
      (err) => {
        console.error('Firestore siteMedia listener error:', err);
      }
    );

    return () => {
      unsubscribeFacilities();
      unsubscribeTeam();
      unsubscribeReviews();
      unsubscribeMinigame();
      unsubscribeSiteMedia();
    };
  }, []);

  const customFacilityImages = useMemo<Partial<Record<FacilityId, string>>>(() => {
    const map: Partial<Record<FacilityId, string>> = {};
    for (const f of baseFacilities) {
      if (f.imageUrl) {
        map[f.id] = f.imageUrl;
      }
    }
    return map;
  }, [baseFacilities]);

  const customMemberImages = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const m of baseTeamMembers) {
      if (m.imageUrl) {
        map[m.id] = m.imageUrl;
      }
    }
    return map;
  }, [baseTeamMembers]);

  const facilities = baseFacilities;
  const teamMembers = baseTeamMembers;

  // Keep localStorage synced as instant local cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.facilities, JSON.stringify(baseFacilities));
    } catch {
      // Ignore
    }
  }, [baseFacilities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.teamMembers, JSON.stringify(baseTeamMembers));
    } catch {
      // Ignore
    }
  }, [baseTeamMembers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {
      try {
        const trimmed = reviews.map((r, idx) =>
          idx > 4 ? { ...r, imageDataUrl: undefined } : r
        );
        localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(trimmed));
      } catch {
        // Ignore
      }
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.minigameEntries, JSON.stringify(minigameEntries));
    } catch {
      // Ignore
    }
  }, [minigameEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.studyAudioName, JSON.stringify(studyAudioName));
    } catch {
      // Ignore
    }
  }, [studyAudioName]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.staffAuth, JSON.stringify(isStaffAuthenticated));
    } catch {
      // Ignore
    }
  }, [isStaffAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auditLog, JSON.stringify(auditLog.slice(0, 20)));
    } catch {
      // Ignore
    }
  }, [auditLog]);

  const saveFacilityImage = useCallback(
    async (facilityId: FacilityId, file: File): Promise<void> => {
      const url = await uploadImageWithSyncFallback(`facilities/${facilityId}`, file);
      setBaseFacilities((prev) =>
        prev.map((item) => (item.id === facilityId ? { ...item, imageUrl: url } : item))
      );
      await setDoc(
        doc(db, 'facilities', facilityId),
        { imageUrl: url },
        { merge: true }
      );
    },
    []
  );

  const resetFacilityImage = useCallback(async (facilityId: FacilityId): Promise<void> => {
    await tryDeleteFromStorage(`facilities/${facilityId}`);
    setBaseFacilities((prev) =>
      prev.map((item) => (item.id === facilityId ? { ...item, imageUrl: '' } : item))
    );
    await setDoc(
      doc(db, 'facilities', facilityId),
      { imageUrl: '' },
      { merge: true }
    );
  }, []);

  const updateTeamMember = useCallback(
    (memberId: string, updates: { name: string; className: string; faculty: string }) => {
      const cleanName = updates.name.trim();
      const cleanClass = updates.className.trim();
      const cleanFaculty = updates.faculty.trim();

      setBaseTeamMembers((prev) =>
        prev.map((m) =>
          m.id === memberId
            ? {
                ...m,
                name: cleanName,
                className: cleanClass,
                faculty: cleanFaculty,
              }
            : m
        )
      );

      void setDoc(
        doc(db, 'teamMembers', memberId),
        {
          name: cleanName,
          className: cleanClass,
          faculty: cleanFaculty,
        },
        { merge: true }
      ).catch((err) => console.error('Failed to update team member:', err));
    },
    []
  );

  const saveMemberImage = useCallback(
    async (memberId: string, file: File): Promise<void> => {
      const url = await uploadImageWithSyncFallback(`teamMembers/${memberId}`, file);
      setBaseTeamMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, imageUrl: url } : m))
      );
      await setDoc(
        doc(db, 'teamMembers', memberId),
        { imageUrl: url },
        { merge: true }
      );
    },
    []
  );

  const clearMemberImage = useCallback(async (memberId: string): Promise<void> => {
    await tryDeleteFromStorage(`teamMembers/${memberId}`);
    setBaseTeamMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, imageUrl: '' } : m))
    );
    await setDoc(
      doc(db, 'teamMembers', memberId),
      { imageUrl: '' },
      { merge: true }
    );
  }, []);

  const saveIntroVideo = useCallback(async (rawUrl: string): Promise<void> => {
    const normalized = normalizeYouTubeUrl(rawUrl);
    if (!normalized) {
      throw new Error('Link YouTube không hợp lệ. Vui lòng dán đường dẫn YouTube đúng định dạng.');
    }
    setIntroVideoUrl(normalized);
    await setDoc(
      doc(db, 'siteMedia', 'main'),
      {
        introVideoUrl: normalized,
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
  }, []);

  const clearIntroVideo = useCallback(async (): Promise<void> => {
    setIntroVideoUrl(null);
    await setDoc(
      doc(db, 'siteMedia', 'main'),
      {
        introVideoUrl: null,
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
  }, []);

  const saveStudyAudio = useCallback(async (rawUrl: string): Promise<void> => {
    const normalized = normalizeYouTubeUrl(rawUrl);
    if (!normalized) {
      throw new Error('Link YouTube không hợp lệ. Vui lòng dán đường dẫn YouTube đúng định dạng.');
    }
    setStudyAudioUrl(normalized);
    setStudyAudioName(normalized);
    await setDoc(
      doc(db, 'siteMedia', 'main'),
      {
        studyAudioUrl: normalized,
        studyAudioName: normalized,
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
  }, []);

  const clearStudyAudio = useCallback(async (): Promise<void> => {
    setStudyAudioUrl(null);
    setStudyAudioName('');
    await setDoc(
      doc(db, 'siteMedia', 'main'),
      {
        studyAudioUrl: null,
        studyAudioName: '',
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
  }, []);

  const updateFacilityOccupied = useCallback(
    (facilityId: FacilityId, nextValue: number, actionLabel: string) => {
      const nowIso = new Date().toISOString();
      const targetSeed = INITIAL_FACILITIES.find((f) => f.id === facilityId);
      const maxCap = targetSeed?.capacity ?? 100;
      const clamped = Math.max(0, Math.min(maxCap, Math.round(nextValue)));

      setBaseFacilities((prev) =>
        prev.map((item) => {
          if (item.id !== facilityId) return item;
          if (clamped !== item.occupied || actionLabel === 'Kiểm kê cuối ca (đặt lại về 0)') {
            setAuditLog((prevLogs) => [
              {
                id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                facilityId: item.id,
                facilityName: item.name,
                previousCount: item.occupied,
                newCount: clamped,
                actionLabel,
                timestampIso: nowIso,
              },
              ...prevLogs.slice(0, 19),
            ]);
          }
          return {
            ...item,
            occupied: clamped,
            lastUpdatedIso: nowIso,
          };
        })
      );

      void setDoc(
        doc(db, 'facilities', facilityId),
        {
          occupied: clamped,
          lastUpdatedIso: nowIso,
        },
        { merge: true }
      ).catch((err) => console.error('Failed to update facility occupied:', err));
    },
    []
  );

  const adjustFacilityOccupied = useCallback((facilityId: FacilityId, delta: number) => {
    const nowIso = new Date().toISOString();
    const targetSeed = INITIAL_FACILITIES.find((f) => f.id === facilityId);
    const maxCap = targetSeed?.capacity ?? 100;

    setBaseFacilities((prev) =>
      prev.map((item) => {
        if (item.id !== facilityId) return item;
        const next = Math.max(0, Math.min(item.capacity, item.occupied + delta));
        if (next === item.occupied) return item;
        setAuditLog((prevLogs) => [
          {
            id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            facilityId: item.id,
            facilityName: item.name,
            previousCount: item.occupied,
            newCount: next,
            actionLabel: delta > 0 ? '+1 Khách vào ngồi' : '-1 Khách rời đi',
            timestampIso: nowIso,
          },
          ...prevLogs.slice(0, 19),
        ]);
        return {
          ...item,
          occupied: next,
          lastUpdatedIso: nowIso,
        };
      })
    );

    const facRef = doc(db, 'facilities', facilityId);
    void runTransaction(db, async (transaction) => {
      const snap = await transaction.get(facRef);
      const current = snap.exists()
        ? Number(snap.data().occupied ?? targetSeed?.occupied ?? 0)
        : (targetSeed?.occupied ?? 0);
      const next = Math.max(0, Math.min(maxCap, current + delta));
      transaction.set(
        facRef,
        {
          occupied: next,
          lastUpdatedIso: nowIso,
        },
        { merge: true }
      );
    }).catch((err) => console.error('Failed to adjust facility occupied:', err));
  }, []);

  const addReview = useCallback(
    (input: {
      facilityId: FacilityId;
      authorName: string;
      isAnonymous: boolean;
      rating: number;
      comment: string;
      imageDataUrl?: string;
    }) => {
      const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const createdAtIso = new Date().toISOString();
      const authorName = input.isAnonymous
        ? 'Sinh viên ULIS (ẩn danh)'
        : input.authorName.trim() || 'Sinh viên ULIS';
      const cleanComment = input.comment.trim();

      const optimisticReview: StudentReview = {
        id: reviewId,
        facilityId: input.facilityId,
        authorName,
        isAnonymous: input.isAnonymous,
        rating: input.rating,
        comment: cleanComment,
        imageDataUrl: input.imageDataUrl,
        status: 'pending',
        createdAtIso,
      };
      setReviews((prev) => [optimisticReview, ...prev]);

      void (async () => {
        try {
          let syncedImageUrl: string | undefined = input.imageDataUrl;
          if (syncedImageUrl && syncedImageUrl.length > 350_000) {
            syncedImageUrl = await compressImageToDataUrl(syncedImageUrl, 900, 0.72);
          }
          const payload: Record<string, unknown> = {
            facilityId: input.facilityId,
            authorName,
            isAnonymous: input.isAnonymous,
            rating: input.rating,
            comment: cleanComment,
            status: 'pending',
            createdAtIso,
          };
          if (syncedImageUrl) {
            payload.imageDataUrl = syncedImageUrl;
          }
          await setDoc(doc(db, 'reviews', reviewId), payload);
        } catch (err) {
          console.error('Failed to save review to Firestore:', err);
        }
      })();
    },
    []
  );

  const updateReviewStatus = useCallback((reviewId: string, status: ReviewStatus) => {
    setReviews((prev) =>
      prev.map((review) => (review.id === reviewId ? { ...review, status } : review))
    );
    void updateDoc(doc(db, 'reviews', reviewId), { status }).catch((err) =>
      console.error('Failed to update review status:', err)
    );
  }, []);

  const deleteReview = useCallback((reviewId: string) => {
    setReviews((prev) => prev.filter((review) => review.id !== reviewId));
    void deleteDoc(doc(db, 'reviews', reviewId)).catch((err) =>
      console.error('Failed to delete review:', err)
    );
  }, []);

  const addMinigameEntry = useCallback(
    (input: { fullName: string; className: string; faculty: string; postUrl: string }) => {
      const entryId = `mg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const submittedAtIso = new Date().toISOString();
      const nextEntry: MinigameEntry = {
        id: entryId,
        fullName: input.fullName.trim(),
        className: input.className.trim(),
        faculty: input.faculty.trim(),
        postUrl: input.postUrl.trim(),
        status: 'pending',
        submittedAtIso,
      };
      setMinigameEntries((prev) => [nextEntry, ...prev]);

      void setDoc(doc(db, 'minigameEntries', entryId), {
        fullName: nextEntry.fullName,
        className: nextEntry.className,
        faculty: nextEntry.faculty,
        postUrl: nextEntry.postUrl,
        status: nextEntry.status,
        submittedAtIso: nextEntry.submittedAtIso,
      }).catch((err) => console.error('Failed to save minigame entry:', err));
    },
    []
  );

  const updateMinigameEntryStatus = useCallback(
    (entryId: string, status: MinigameEntryStatus) => {
      setMinigameEntries((prev) =>
        prev.map((entry) => (entry.id === entryId ? { ...entry, status } : entry))
      );
      void updateDoc(doc(db, 'minigameEntries', entryId), { status }).catch((err) =>
        console.error('Failed to update minigame entry status:', err)
      );
    },
    []
  );

  const deleteMinigameEntry = useCallback((entryId: string) => {
    setMinigameEntries((prev) => prev.filter((entry) => entry.id !== entryId));
    void deleteDoc(doc(db, 'minigameEntries', entryId)).catch((err) =>
      console.error('Failed to delete minigame entry:', err)
    );
  }, []);

  const loginStaff = useCallback((username: string, password: string): boolean => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();
    if (cleanUser === 'staff_ulis' && cleanPass === 'ulis2026') {
      setIsStaffAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const logoutStaff = useCallback(() => {
    setIsStaffAuthenticated(false);
  }, []);

  return {
    facilities,
    teamMembers,
    reviews,
    minigameEntries,
    auditLog,
    isStaffAuthenticated,
    customFacilityImages,
    customMemberImages,
    introVideoUrl,
    studyAudioUrl,
    studyAudioName,
    updateFacilityOccupied,
    adjustFacilityOccupied,
    addReview,
    updateReviewStatus,
    deleteReview,
    addMinigameEntry,
    updateMinigameEntryStatus,
    deleteMinigameEntry,
    loginStaff,
    logoutStaff,
    saveFacilityImage,
    resetFacilityImage,
    updateTeamMember,
    saveMemberImage,
    clearMemberImage,
    saveIntroVideo,
    clearIntroVideo,
    saveStudyAudio,
    clearStudyAudio,
  };
}
