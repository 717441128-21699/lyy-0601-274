export { mockHouses, campusOptions, houseTypeOptions, orientationOptions, priceRangeOptions, distanceOptions, checkInQuickOptions, checkInMonthOptions, type CheckInFilter, type CheckInOption } from './houses';
export { mockCustomers, statusLabels } from './customers';
export { mockSchedules, statusLabels as scheduleStatusLabels, cancelReasonLabels } from './schedules';
export { mockDeals, statusLabels as contractStatusLabels } from './deals';
export { mockRankingData } from './rankings';

export interface Agent {
  id: string;
  name: string;
  avatar: string;
}

const agentNames = ['张小明', '李华', '王芳', '刘洋', '陈静', '赵强', '孙丽', '周磊'];
const avatarImageIds = [64, 91, 177, 338, 1027, 237, 659, 718];
export const mockAgents: Agent[] = Array.from({ length: 8 }, (_, i) => ({
  id: `agent_${i + 1}`,
  name: agentNames[i % agentNames.length],
  avatar: `https://picsum.photos/id/${avatarImageIds[i % avatarImageIds.length]}/200/200`
}));
