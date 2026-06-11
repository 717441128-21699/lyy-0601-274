export type CampusType = '东校区' | '西校区' | '南校区' | '北校区' | '新校区';
export type HouseType = '一室一厅' | '两室一厅' | '三室一厅' | '三室两厅' | '单间合租' | '主卧合租' | '次卧合租';
export type OrientationType = '东' | '南' | '西' | '北' | '东南' | '南北通透';
export type KeyStatus = 'available' | 'unavailable' | 'deposit';
export type TagType = 'hot' | 'new' | 'recommend' | 'near';

export interface House {
  id: string;
  title: string;
  cover: string;
  images: string[];
  price: number;
  originalPrice?: number;
  houseType: HouseType;
  area: number;
  floor: string;
  orientation: OrientationType;
  campus: CampusType;
  distance: number;
  address: string;
  checkInDate: string;
  keyStatus: KeyStatus;
  keyLocation?: string;
  tags: TagType[];
  facilities: string[];
  agentName: string;
  updatedAt: string;
}

export interface FilterState {
  campus: CampusType | null;
  priceRange: [number, number] | null;
  houseType: HouseType | null;
  maxDistance: number | null;
  orientation: OrientationType | null;
  checkInMonth: string | null;
}

export interface FollowUp {
  id: string;
  date: string;
  content: string;
  evaluation?: string;
}

export type CustomerStatus = 'pending' | 'viewing' | 'negotiating' | 'dealed' | 'lost';

export interface Customer {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  gender: 'male' | 'female';
  grade: string;
  school: string;
  major: string;
  budgetMin: number;
  budgetMax: number;
  roommates: number;
  tabooConditions: string[];
  preferredCampus: CampusType[];
  preferredHouseType: HouseType[];
  followUps: FollowUp[];
  status: CustomerStatus;
  lastContactAt: string;
  nextContactAt: string;
  note: string;
  source: string;
  createdAt: string;
}

export type ScheduleStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type CancelReason = 'customer_cancel' | 'house_rented' | 'time_conflict' | 'other';

export interface SchedulePhoto {
  id: string;
  url: string;
  note: string;
}

export interface Schedule {
  id: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  houseIds: string[];
  houseNames: string[];
  date: string;
  startTime: string;
  endTime: string;
  meetingPoint: string;
  status: ScheduleStatus;
  arrivedAt?: string;
  photos: SchedulePhoto[];
  notes: string;
  cancelReason?: CancelReason;
  cancelNote?: string;
  routeDistance?: number;
  agentId: string;
  agentName: string;
  createdAt: string;
}

export type ContractStatus = 'draft' | 'landlord_confirmed' | 'signed' | 'deposit_paid' | 'completed';

export interface Deal {
  id: string;
  contractNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  houseId: string;
  houseName: string;
  houseAddress: string;
  landlordName: string;
  landlordPhone: string;
  rentPrice: number;
  depositAmount: number;
  serviceFee: number;
  leaseStartDate: string;
  leaseEndDate: string;
  leaseMonths: number;
  paymentMethod: string;
  landlordConfirmed: boolean;
  landlordConfirmedAt?: string;
  contractStatus: ContractStatus;
  specialClauses: string;
  agentId: string;
  agentName: string;
  dealAmount: number;
  createdAt: string;
  completedAt?: string;
}

export interface RankingItem {
  rank: number;
  agentId: string;
  agentName: string;
  avatar: string;
  viewingCount: number;
  dealCount: number;
  conversionRate: number;
  pendingFollowUps: number;
  dealAmount: number;
}

export interface RankingData {
  period: string;
  totalViewings: number;
  totalDeals: number;
  avgConversionRate: number;
  totalPendingFollowUps: number;
  items: RankingItem[];
}
