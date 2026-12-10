import { HomiesFacility, StudentReview, TeamMember } from '../types';

function minutesAgoIso(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();
}

export const VNU_STUDENT_ILLUSTRATION_URL = '/assets/vnu-student-writing.png?v=3';

export const INITIAL_FACILITIES: HomiesFacility[] = [
  {
    id: 'da-nang',
    name: 'HOMIES Đa năng',
    shortName: 'Đa năng',
    location: 'Khu Liên hợp Thể thao',
    openingHoursText:
      'Từ 7h00 - 18h00 tất cả các ngày trong tuần, trừ ngày lễ và kỳ nghỉ hè',
    schedule: {
      openHour: 7,
      openMinute: 0,
      closeHour: 18,
      closeMinute: 0,
      daysOpen: [0, 1, 2, 3, 4, 5, 6],
    },
    capacity: 100,
    occupied: 38,
    imageUrl: '',
    imageAlt: 'Không gian học tập cộng đồng HOMIES Đa năng tại Khu Liên hợp Thể thao ULIS',
    lastUpdatedIso: minutesAgoIso(2),
  },
  {
    id: 'thu-vien-a2',
    name: 'Thư viện A2',
    shortName: 'Thư viện A2',
    location: 'Tầng 1 tòa A2',
    openingHoursText: 'Từ 7h30 - 16h30 từ thứ 2 đến thứ 6',
    schedule: {
      openHour: 7,
      openMinute: 30,
      closeHour: 16,
      closeMinute: 30,
      daysOpen: [1, 2, 3, 4, 5],
    },
    capacity: 31,
    occupied: 28,
    imageUrl: '',
    imageAlt: 'Phòng đọc tại Thư viện A2 tầng 1 tòa A2 ULIS',
    lastUpdatedIso: minutesAgoIso(4),
  },
  {
    id: 'homies-b2',
    name: 'HOMIES B2',
    shortName: 'HOMIES B2',
    location: 'Tầng 1 giảng đường B2',
    openingHoursText: 'Từ 6h30 - 18h00 từ thứ 2 đến thứ 6',
    schedule: {
      openHour: 6,
      openMinute: 30,
      closeHour: 18,
      closeMinute: 0,
      daysOpen: [1, 2, 3, 4, 5],
    },
    capacity: 108,
    occupied: 74,
    imageUrl: '',
    imageAlt: 'Không gian học tập HOMIES B2 tầng 1 giảng đường B2 ULIS',
    lastUpdatedIso: minutesAgoIso(1),
  },
  {
    id: 'homies-c3',
    name: 'HOMIES C3',
    shortName: 'HOMIES C3',
    location: 'Khu công trình khoa Pháp',
    openingHoursText: 'Từ 6h30 - 21h00 tất cả các ngày trong tuần',
    schedule: {
      openHour: 6,
      openMinute: 30,
      closeHour: 21,
      closeMinute: 0,
      daysOpen: [0, 1, 2, 3, 4, 5, 6],
    },
    capacity: 108,
    occupied: 44,
    imageUrl: '',
    imageAlt: 'Không gian học tập HOMIES C3 khu công trình khoa Pháp ULIS',
    lastUpdatedIso: minutesAgoIso(3),
  },
];

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-1',
    name: 'Thành viên 1',
    className: 'Lớp: QH2023.F1.E1',
    faculty: 'Khoa: Sư phạm Tiếng Anh',
    imageUrl: '',
  },
  {
    id: 'member-2',
    name: 'Thành viên 2',
    className: 'Lớp: QH2023.F1.E2',
    faculty: 'Khoa: Ngôn ngữ và Văn hóa Anh',
    imageUrl: '',
  },
  {
    id: 'member-3',
    name: 'Thành viên 3',
    className: 'Lớp: QH2023.F1.F1',
    faculty: 'Khoa: Ngôn ngữ và Văn hóa Pháp',
    imageUrl: '',
  },
  {
    id: 'member-4',
    name: 'Thành viên 4',
    className: 'Lớp: QH2023.F1.C1',
    faculty: 'Khoa: Ngôn ngữ và Văn hóa Trung Quốc',
    imageUrl: '',
  },
  {
    id: 'member-5',
    name: 'Thành viên 5',
    className: 'Lớp: QH2023.F1.J1',
    faculty: 'Khoa: Ngôn ngữ và Văn hóa Nhật Bản',
    imageUrl: '',
  },
  {
    id: 'member-6',
    name: 'Thành viên 6',
    className: 'Lớp: QH2023.F1.K1',
    faculty: 'Khoa: Ngôn ngữ và Văn hóa Hàn Quốc',
    imageUrl: '',
  },
  {
    id: 'member-7',
    name: 'Thành viên 7',
    className: 'Lớp: QH2023.F1.D1',
    faculty: 'Khoa: Ngôn ngữ và Văn hóa Đức',
    imageUrl: '',
  },
];

export const INITIAL_REVIEWS: StudentReview[] = [
  {
    id: 'rev-1',
    facilityId: 'homies-c3',
    authorName: 'Nguyễn Minh Anh - QH2023 Khoa Pháp',
    isAnonymous: false,
    rating: 5,
    comment:
      'Buổi tối C3 mở đến 21h rất tiện cho mấy hôm chạy deadline dịch thuật. Ánh sáng đèn bàn dịu mắt, nhìn ra sân cây xanh thoáng mát và wifi ổn định.',
    status: 'approved',
    createdAtIso: minutesAgoIso(48),
  },
  {
    id: 'rev-2',
    facilityId: 'homies-b2',
    authorName: 'Sinh viên ULIS (ẩn danh)',
    isAnonymous: true,
    rating: 4,
    comment:
      'Vị trí tầng 1 B2 tiện ghé giữa hai ca học. Điều hòa chạy mát, tuy nhiên dãy bàn sát cửa kính phía trong có 2 ổ cắm hơi lỏng, mong cơ sở kiểm tra lại giúp sinh viên.',
    status: 'approved',
    createdAtIso: minutesAgoIso(115),
  },
  {
    id: 'rev-3',
    facilityId: 'thu-vien-a2',
    authorName: 'Trần Quang Huy - QH2022 Tiếng Anh',
    isAnonymous: false,
    rating: 5,
    comment:
      'Yên tĩnh nhất trường, hợp để ôn thi và đọc giáo trình. Vì chỉ có 31 chỗ nên sáng nào mình cũng kiểm tra trên USEATIFY trước khi đi để đỡ mất công quay về.',
    status: 'approved',
    createdAtIso: minutesAgoIso(210),
  },
  {
    id: 'rev-4',
    facilityId: 'da-nang',
    authorName: 'Sinh viên ULIS (ẩn danh)',
    isAnonymous: true,
    rating: 5,
    comment:
      'Không gian rộng rãi, trần cao nên không bị bí ngay cả lúc đông sinh viên học nhóm. Bàn gỗ sạch sẽ, ổ điện bố trí đều ở giữa bàn rất dễ cắm sạc laptop.',
    status: 'approved',
    createdAtIso: minutesAgoIso(320),
  },
];
