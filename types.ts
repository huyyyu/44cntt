export type AppTab = 'home' | 'guest' | 'staff' | 'team' | 'events';

export type FacilityId = 'da-nang' | 'thu-vien-a2' | 'homies-b2' | 'homies-c3';

export type OccupancyLevel = 'low' | 'medium' | 'high';

export interface OpeningSchedule {
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  /** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
  daysOpen: number[];
}

export interface HomiesFacility {
  id: FacilityId;
  name: string;
  shortName: string;
  location: string;
  openingHoursText: string;
  schedule: OpeningSchedule;
  capacity: number;
  occupied: number;
  imageUrl: string;
  imageAlt: string;
  lastUpdatedIso: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface StudentReview {
  id: string;
  facilityId: FacilityId;
  authorName: string;
  isAnonymous: boolean;
  rating: number;
  comment: string;
  imageDataUrl?: string;
  status: ReviewStatus;
  createdAtIso: string;
}

export interface TeamMember {
  id: string;
  name: string;
  className: string;
  faculty: string;
  imageUrl: string;
}

export interface StaffAuditEntry {
  id: string;
  facilityId: FacilityId;
  facilityName: string;
  previousCount: number;
  newCount: number;
  actionLabel: string;
  timestampIso: string;
}

export type MinigameEntryStatus = 'pending' | 'approved' | 'rejected';

export interface MinigameEntry {
  id: string;
  fullName: string;
  className: string;
  faculty: string;
  postUrl: string;
  status: MinigameEntryStatus;
  submittedAtIso: string;
}
