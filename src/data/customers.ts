import type { Customer, CustomerStatus, FollowUp, CampusType, HouseType } from '@/types';

const campuses: CampusType[] = ['东校区', '西校区', '南校区', '北校区', '新校区'];
const houseTypes: HouseType[] = ['一室一厅', '两室一厅', '三室一厅', '三室两厅', '单间合租', '主卧合租', '次卧合租'];
const statuses: CustomerStatus[] = ['pending', 'viewing', 'negotiating', 'dealed', 'lost'];
const sources = ['线上咨询', '门店登记', '老客户介绍', '校园推广', '朋友推荐', '网络平台'];
const grades = ['大一', '大二', '大三', '大四', '研一', '研二', '研三', '博士'];
const schools = ['理工大学', '师范大学', '财经大学', '科技大学', '医科大学', '农业大学'];
const majors = ['计算机科学', '软件工程', '金融学', '会计学', '机械工程', '电子信息', '临床医学', '外国语'];
const taboos = [
  '不养宠物', '不抽烟', '不喝酒', '安静不吵闹', '作息规律',
  '不合租异性', '不要一楼', '不要顶楼', '要有电梯', '要有空调'
];
const names = ['王小明', '李小华', '张晓芳', '刘志强', '陈美丽', '赵文博', '孙雅婷', '周子豪', '吴晓敏', '郑俊杰', '冯诗琪', '何志鹏', '林晓彤', '黄嘉豪', '罗思琪'];
const genders: ('male' | 'female')[] = ['male', 'female'];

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

function formatDateTime(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(randomInt(9, 18), randomInt(0, 59));
  return date.toISOString().split('.')[0].replace('T', ' ');
}

function generateFollowUps(count: number, customerName: string): FollowUp[] {
  const followUpContents = [
    `客户${customerName}初次来电咨询，预算明确，需求两居室，已推荐3套房源`,
    '微信沟通房源细节，客户对楼层朝向有要求，约定周末看房',
    '带客户看房2套，客户对第一套比较满意，回去和家人商量',
    '客户反馈家人看过房源，希望价格能再优惠200元/月',
    '约房东面谈议价，最终达成一致，价格优惠150元',
    '合同签约完成，押金租金已付，客户满意度较高',
    '客户表示学校附近房源，优先考虑距离和安全性',
    '客户是考研学生，需要安静环境，已推荐带独立卫浴的房源'
  ];
  const evaluations = [
    '客户意向较强，预算匹配度高',
    '客户比较谨慎，需要多对比几套',
    '客户需求明确，重点是安静和距离',
    '客户家长意见很重要，需要继续跟进',
    '客户对价格敏感，性价比优先'
  ];

  return Array.from({ length: count }, (_, i) => {
    const idx = randomInt(0, followUpContents.length - 1);
    return {
      id: `followup_${Date.now()}_${i}`,
      date: formatDate(-i * 2 - 1),
      content: followUpContents[idx],
      evaluation: Math.random() > 0.5 ? evaluations[randomInt(0, evaluations.length - 1)] : undefined
    };
  });
}

const avatarImageIds = [64, 91, 177, 338, 1027, 237, 659, 718, 783, 1025];

export const mockCustomers: Customer[] = Array.from({ length: 12 }, (_, i) => {
  const name = names[i % names.length];
  const gender = pickRandom(genders) as 'male' | 'female';
  const budgetMin = randomInt(500, 1500);
  const budgetMax = budgetMin + randomInt(300, 1500);
  const roommates = randomInt(0, 3);
  const tabooCount = randomInt(1, 4);
  const tabooList = pickRandom(taboos, tabooCount) as unknown as string[];
  const preferredCampusCount = randomInt(1, 2);
  const preferredCampusList = pickRandom(campuses, preferredCampusCount) as unknown as CampusType[];
  const preferredHouseTypeCount = randomInt(1, 3);
  const preferredHouseTypeList = pickRandom(houseTypes, preferredHouseTypeCount) as unknown as HouseType[];
  const followUpCount = randomInt(1, 5);
  const status = pickRandom(statuses) as CustomerStatus;
  const avatarId = avatarImageIds[i % avatarImageIds.length];

  return {
    id: `customer_${i + 1}`,
    name,
    avatar: `https://picsum.photos/id/${avatarId}/200/200`,
    phone: `138${randomInt(10000000, 99999999)}`,
    gender,
    grade: pickRandom(grades) as string,
    school: pickRandom(schools) as string,
    major: pickRandom(majors) as string,
    budgetMin,
    budgetMax,
    roommates,
    tabooConditions: tabooList,
    preferredCampus: preferredCampusList,
    preferredHouseType: preferredHouseTypeList,
    followUps: generateFollowUps(followUpCount, name),
    status,
    lastContactAt: formatDateTime(-randomInt(0, 7)),
    nextContactAt: formatDate(randomInt(1, 5)),
    note: status === 'lost' ? '客户找到更便宜的房源' : '持续跟进中',
    source: pickRandom(sources) as string,
    createdAt: formatDate(-randomInt(5, 30))
  };
});

export const statusLabels: Record<CustomerStatus, { label: string; color: string }> = {
  pending: { label: '待跟进', color: '#FF7D00' },
  viewing: { label: '看房中', color: '#2E7DFF' },
  negotiating: { label: '洽谈中', color: '#FF7D4D' },
  dealed: { label: '已成交', color: '#00B42A' },
  lost: { label: '已流失', color: '#86909C' }
};
