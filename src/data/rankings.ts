import type { RankingData, RankingItem } from '@/types';

const agentNames = ['张小明', '李华', '王芳', '刘洋', '陈静', '赵强', '孙丽', '周磊'];
const avatarImageIds = [64, 91, 177, 338, 1027, 237, 659, 718];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const mockRankingData: RankingData = (() => {
  const items: RankingItem[] = Array.from({ length: 8 }, (_, i) => {
    const viewingCount = randomInt(20, 80);
    const dealCount = randomInt(5, Math.floor(viewingCount * 0.5));
    const conversionRate = parseFloat(((dealCount / viewingCount) * 100).toFixed(1));
    const pendingFollowUps = randomInt(3, 15);
    const dealAmount = dealCount * randomInt(3000, 8000);

    return {
      rank: i + 1,
      agentId: `agent_${i + 1}`,
      agentName: agentNames[i % agentNames.length],
      avatar: `https://picsum.photos/id/${avatarImageIds[i % avatarImageIds.length]}/200/200`,
      viewingCount,
      dealCount,
      conversionRate,
      pendingFollowUps,
      dealAmount
    };
  }).sort((a, b) => b.dealCount - a.dealCount || b.viewingCount - a.viewingCount)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  const totalViewings = items.reduce((sum, item) => sum + item.viewingCount, 0);
  const totalDeals = items.reduce((sum, item) => sum + item.dealCount, 0);
  const avgConversionRate = parseFloat(((totalDeals / totalViewings) * 100).toFixed(1));
  const totalPendingFollowUps = items.reduce((sum, item) => sum + item.pendingFollowUps, 0);

  return {
    period: '本月',
    totalViewings,
    totalDeals,
    avgConversionRate,
    totalPendingFollowUps,
    items
  };
})();
