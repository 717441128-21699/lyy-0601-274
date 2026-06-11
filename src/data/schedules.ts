import type { Schedule, ScheduleStatus, CancelReason, SchedulePhoto } from '@/types';

const statuses: ScheduleStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
const cancelReasons: CancelReason[] = ['customer_cancel', 'house_rented', 'time_conflict', 'other'];
const customerNames = ['王小明', '李小华', '张晓芳', '刘志强', '陈美丽', '赵文博', '孙雅婷', '周子豪', '吴晓敏', '郑俊杰'];
const houseNames = [
  '精装朝南主卧带阳台',
  '温馨两室一厅近地铁',
  '东校区旁一室独立卫浴',
  '阳光充足南北通透三居',
  '新装修合租单间拎包入住',
  '西校区近东门精装两居',
  '南校区旁主卧独卫带飘窗',
  '电梯房三室两厅家具齐全'
];
const meetingPoints = [
  '东校区南门保安亭',
  '西校区东门传达室',
  '南校区北门便利店门口',
  '北校区西门站牌',
  '新校区正门广场',
  '地铁站A出口'
];
const agents = ['张小明', '李华', '王芳', '刘洋', '陈静'];
const notesList = [
  '客户考研，需要安静环境，重点看独立卫浴房源',
  '客户与父母一起来看房，父母意见很重要',
  '客户预算有限，优先考虑合租房源',
  '客户急需入住，注意确认可入住时间',
  '客户有车，需要考虑停车位问题',
  '客户宠物过敏，确认房源无宠物居住史'
];
const cancelNotesList = [
  '客户临时有考试改时间',
  '房源被其他客户抢先签约',
  '客户时间改到下周一',
  '客户找到更合适的房源了'
];

const avatarImageIds = [64, 91, 177, 338, 1027, 237, 659, 718, 783, 1025];
const photoImageIds = [225, 230, 582, 598, 3, 787, 1082, 1015, 1036];

function pickRandom<T>(arr: T[]): T {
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

function formatTime(hour: number, minute: number): string {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

function generatePhotos(status: ScheduleStatus): SchedulePhoto[] {
  if (status !== 'completed' || Math.random() > 0.6) return [];
  const count = randomInt(1, 3);
  return Array.from({ length: count }, (_, i) => ({
    id: `photo_${Date.now()}_${i}`,
    url: `https://picsum.photos/id/${photoImageIds[(i + randomInt(0, 8)) % photoImageIds.length]}/600/400`,
    note: pickRandom(['客厅整体不错', '卧室采光好', '厨房设施齐全', '卫生间干净', '阳台视野好'])
  }));
}

export const mockSchedules: Schedule[] = Array.from({ length: 12 }, (_, i) => {
  const status = pickRandom(statuses) as ScheduleStatus;
  const daysOffset = status === 'completed' ? -randomInt(1, 14) : status === 'cancelled' ? -randomInt(0, 7) : randomInt(0, 7);
  const startHour = randomInt(9, 17);
  const startMinute = [0, 30][randomInt(0, 1)];
  const durationHours = randomInt(1, 3);
  const endHour = Math.min(startHour + durationHours, 20);
  const houseCount = randomInt(1, 3);
  const selectedHouses: string[] = [];
  const selectedHouseIds: string[] = [];
  for (let h = 0; h < houseCount; h++) {
    const idx = randomInt(0, houseNames.length - 1);
    selectedHouses.push(houseNames[idx]);
    selectedHouseIds.push(`house_${idx + 1}`);
  }
  const cancelReason = status === 'cancelled' ? pickRandom(cancelReasons) as CancelReason : undefined;
  const arrivedAt = (status === 'confirmed' || status === 'completed')
    ? formatTime(startHour + randomInt(0, 1), startMinute + randomInt(0, 15))
    : undefined;

  return {
    id: `schedule_${i + 1}`,
    customerId: `customer_${randomInt(1, 12)}`,
    customerName: customerNames[i % customerNames.length],
    customerAvatar: `https://picsum.photos/id/${avatarImageIds[i % avatarImageIds.length]}/200/200`,
    houseIds: selectedHouseIds,
    houseNames: selectedHouses,
    date: formatDate(daysOffset),
    startTime: formatTime(startHour, startMinute),
    endTime: formatTime(endHour, startMinute),
    meetingPoint: pickRandom(meetingPoints) as string,
    status,
    arrivedAt,
    photos: generatePhotos(status),
    notes: pickRandom(notesList) as string,
    cancelReason,
    cancelNote: status === 'cancelled' ? pickRandom(cancelNotesList) : undefined,
    routeDistance: randomInt(500, 5000),
    agentId: `agent_${randomInt(1, 5)}`,
    agentName: pickRandom(agents) as string,
    createdAt: formatDate(daysOffset - randomInt(1, 3))
  };
});

export const statusLabels: Record<ScheduleStatus, { label: string; color: string }> = {
  pending: { label: '待确认', color: '#FF7D00' },
  confirmed: { label: '已到场', color: '#2E7DFF' },
  completed: { label: '已完成', color: '#00B42A' },
  cancelled: { label: '已取消', color: '#86909C' }
};

export const cancelReasonLabels: Record<CancelReason, string> = {
  customer_cancel: '客户取消',
  house_rented: '房源已租',
  time_conflict: '时间冲突',
  other: '其他原因'
};
