import type { Deal, ContractStatus } from '@/types';

const statuses: ContractStatus[] = ['draft', 'landlord_confirmed', 'signed', 'deposit_paid', 'completed'];
const customerNames = ['王小明', '李小华', '张晓芳', '刘志强', '陈美丽', '赵文博', '孙雅婷', '周子豪', '吴晓敏', '郑俊杰'];
const landlordNames = ['刘房东', '陈房东', '王房东', '张房东', '李房东', '赵房东', '孙房东', '周房东'];
const houseNames = [
  '精装朝南主卧带阳台', '温馨两室一厅近地铁', '东校区旁一室独立卫浴',
  '阳光充足南北通透三居', '新装修合租单间拎包入住', '西校区近东门精装两居',
  '南校区旁主卧独卫带飘窗', '电梯房三室两厅家具齐全', '北校区500米精装一居室',
  '新校区旁合租次卧带空调'
];
const addresses = [
  '文化路88号翰林苑3栋2单元302',
  '学府街126号书香门第5栋1单元501',
  '校园路66号学府花园2栋3单元101',
  '学子街99号青年公寓A栋806',
  '知书路18号怡园小区7栋2单元402'
];
const paymentMethods = ['押一付三', '押一付六', '押二付一', '押一付一', '年付'];
const agents = ['张小明', '李华', '王芳', '刘洋', '陈静'];
const clausesList = [
  '租期内不可转租，退租需提前30天通知',
  '水电燃气费按实际使用支付，物业费由房东承担',
  '房屋维修由房东负责，人为损坏由租客承担',
  '允许养小型宠物，需保持房屋清洁',
  '可提前7天申请续租，续租租金不变'
];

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

function formatDateTime(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('.')[0].replace('T', ' ');
}

function generateContractNo(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  return `HT${dateStr}${randomInt(1000, 9999)}`;
}

export const mockDeals: Deal[] = Array.from({ length: 10 }, (_, i) => {
  const status = pickRandom(statuses) as ContractStatus;
  const rentPrice = randomInt(800, 3500);
  const leaseMonths = [3, 6, 12, 24][randomInt(0, 3)];
  const depositAmount = rentPrice * (randomInt(1, 2));
  const serviceFee = Math.round(rentPrice * 0.5 * 100) / 100;
  const dealAmount = rentPrice * leaseMonths + serviceFee;
  const startDateOffset = status === 'draft' ? randomInt(0, 7) : randomInt(-60, 0);
  const startDate = formatDate(startDateOffset);
  const endDateObj = new Date(startDate);
  endDateObj.setMonth(endDateObj.getMonth() + leaseMonths);
  const endDate = endDateObj.toISOString().split('T')[0];
  const landlordConfirmed = status !== 'draft';

  return {
    id: `deal_${i + 1}`,
    contractNo: generateContractNo(),
    customerId: `customer_${randomInt(1, 12)}`,
    customerName: customerNames[i % customerNames.length],
    customerPhone: `138${randomInt(10000000, 99999999)}`,
    houseId: `house_${i + 1}`,
    houseName: houseNames[i % houseNames.length],
    houseAddress: addresses[i % addresses.length],
    landlordName: pickRandom(landlordNames) as string,
    landlordPhone: `139${randomInt(10000000, 99999999)}`,
    rentPrice,
    depositAmount,
    serviceFee,
    leaseStartDate: startDate,
    leaseEndDate: endDate,
    leaseMonths,
    paymentMethod: pickRandom(paymentMethods) as string,
    landlordConfirmed,
    landlordConfirmedAt: landlordConfirmed ? formatDateTime(startDateOffset + randomInt(0, 2)) : undefined,
    contractStatus: status,
    specialClauses: pickRandom(clausesList) as string,
    agentId: `agent_${randomInt(1, 5)}`,
    agentName: pickRandom(agents) as string,
    dealAmount,
    createdAt: formatDateTime(startDateOffset - randomInt(1, 5)),
    completedAt: status === 'completed' ? formatDateTime(startDateOffset + randomInt(1, 5)) : undefined
  };
});

export const statusLabels: Record<ContractStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: '#86909C' },
  landlord_confirmed: { label: '房东确认', color: '#FF7D00' },
  signed: { label: '已签约', color: '#2E7DFF' },
  deposit_paid: { label: '已收押金', color: '#722ED1' },
  completed: { label: '已完成', color: '#00B42A' }
};
