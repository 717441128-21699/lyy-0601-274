import type { House, CampusType, HouseType, OrientationType, KeyStatus, TagType } from '@/types';

const campuses: CampusType[] = ['东校区', '西校区', '南校区', '北校区', '新校区'];
const houseTypes: HouseType[] = ['一室一厅', '两室一厅', '三室一厅', '三室两厅', '单间合租', '主卧合租', '次卧合租'];
const orientations: OrientationType[] = ['东', '南', '西', '北', '东南', '南北通透'];
const keyStatuses: KeyStatus[] = ['available', 'unavailable', 'deposit'];
const allTags: TagType[] = ['hot', 'new', 'recommend', 'near'];
const allFacilities = ['空调', '洗衣机', '冰箱', '热水器', 'WiFi', '独立卫浴', '衣柜', '书桌', '阳台', '电梯', '暖气', '油烟机'];

const houseTitles = [
  '精装朝南主卧带阳台',
  '温馨两室一厅近地铁',
  '东校区旁一室独立卫浴',
  '阳光充足南北通透三居',
  '新装修合租单间拎包入住',
  '西校区近东门精装两居',
  '南校区旁主卧独卫带飘窗',
  '电梯房三室两厅家具齐全',
  '北校区500米精装一居室',
  '新校区旁合租次卧带空调',
  '市中心近校区三室合租',
  '豪华装修一居室拎包入住',
  '南校区东门两室一厅整租',
  '北校区对面单间带独立卫浴',
  '地铁口三室一厅精装修'
];

const addresses = [
  '文化路88号翰林苑',
  '学府街126号书香门第',
  '校园路66号学府花园',
  '学子街99号青年公寓',
  '知书路18号怡园小区',
  '明德北街52号春华苑',
  '新民路33号秋实小区',
  '图书馆路11号博雅园',
  '体育场路77号阳光花园',
  '科研楼路22号智慧苑'
];

const agents = ['张小明', '李华', '王芳', '刘洋', '陈静', '赵强', '孙丽', '周磊'];

const imageIds = [225, 230, 582, 598, 3, 787, 1082, 1015, 1036, 1039, 1044, 292, 312, 326, 401, 431];

function pickRandom<T>(arr: T[], count?: number): T {
  if (count !== undefined) {
    const result: T[] = [];
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      result.push(shuffled[i]);
    }
    return result as unknown as T;
  }
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0];
}

function generateUpdatedAt(): string {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, 30));
  date.setHours(randomInt(8, 20), randomInt(0, 59));
  return date.toISOString().split('.')[0].replace('T', ' ');
}

export const mockHouses: House[] = Array.from({ length: 15 }, (_, i) => {
  const price = randomInt(500, 3500);
  const campus = pickRandom(campuses) as CampusType;
  const hType = pickRandom(houseTypes) as HouseType;
  const orientation = pickRandom(orientations) as OrientationType;
  const keyStatus = pickRandom(keyStatuses) as KeyStatus;
  const tags = (pickRandom(allTags, randomInt(0, 3)) as unknown as TagType[]);
  const facilities = (pickRandom(allFacilities, randomInt(4, 8)) as unknown as string[]);
  const imgId = imageIds[i % imageIds.length];
  const imgId2 = imageIds[(i + 3) % imageIds.length];
  const imgId3 = imageIds[(i + 7) % imageIds.length];
  const hasDiscount = Math.random() > 0.6;

  return {
    id: `house_${i + 1}`,
    title: houseTitles[i % houseTitles.length],
    cover: `https://picsum.photos/id/${imgId}/400/300`,
    images: [
      `https://picsum.photos/id/${imgId}/750/500`,
      `https://picsum.photos/id/${imgId2}/750/500`,
      `https://picsum.photos/id/${imgId3}/750/500`
    ],
    price,
    originalPrice: hasDiscount ? price + randomInt(100, 500) : undefined,
    houseType: hType,
    area: randomInt(15, 120),
    floor: `${randomInt(1, 6)}/${randomInt(3, 8)}层`,
    orientation,
    campus,
    distance: randomInt(50, 2500),
    address: addresses[i % addresses.length],
    checkInDate: formatDate(randomInt(0, 60)),
    keyStatus,
    keyLocation: keyStatus === 'available' ? `前台${randomInt(1, 5)}号柜` : keyStatus === 'deposit' ? '业主处' : undefined,
    tags,
    facilities,
    agentName: pickRandom(agents) as string,
    updatedAt: generateUpdatedAt()
  };
});

export const campusOptions: CampusType[] = campuses;
export const houseTypeOptions: HouseType[] = houseTypes;
export const orientationOptions: OrientationType[] = orientations;
export const priceRangeOptions = [
  { label: '500以下', value: [0, 500] as [number, number] },
  { label: '500-1000', value: [500, 1000] as [number, number] },
  { label: '1000-2000', value: [1000, 2000] as [number, number] },
  { label: '2000-3000', value: [2000, 3000] as [number, number] },
  { label: '3000以上', value: [3000, 99999] as [number, number] }
];
export const distanceOptions = [
  { label: '500米内', value: 500 },
  { label: '1公里内', value: 1000 },
  { label: '2公里内', value: 2000 },
  { label: '3公里内', value: 3000 }
];

import { getNextMonths } from '@/utils';

export type CheckInOption =
  | { type: 'quick'; value: 'today' | 'week' | 'month'; label: string }
  | { type: 'month'; value: string; label: string };

export const checkInQuickOptions: Extract<CheckInOption, { type: 'quick' }>[] = [
  { type: 'quick', value: 'today', label: '🟢 今天可住' },
  { type: 'quick', value: 'week', label: '📅 本周可住' },
  { type: 'quick', value: 'month', label: '📆 本月可住' }
];

export const checkInMonthOptions = (): Extract<CheckInOption, { type: 'month' }>[] => {
  return getNextMonths(6).map(m => ({
    type: 'month' as const,
    value: m.value,
    label: m.label
  }));
};

export type CheckInFilter =
  | { type: 'quick'; value: 'today' | 'week' | 'month' }
  | { type: 'month'; value: string }
  | null;
