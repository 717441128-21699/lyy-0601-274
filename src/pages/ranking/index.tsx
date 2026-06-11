import React, { useState, useMemo } from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import styles from './index.module.scss';
import type { RankingItem, CustomerStatus } from '@/types';
import { mockRankingData, mockCustomers } from '@/data';
import { isWithinDays } from '@/utils';
import classnames from 'classnames';

type Period = 'week' | 'month' | 'year';

const periodLabels: Record<Period, string> = {
  week: '本周',
  month: '本月',
  year: '本年'
};

const RankingPage: React.FC = () => {
  const [period, setPeriod] = useState<Period>('month');
  const [rankings, setRankings] = useState<RankingItem[]>([]);

  useDidShow(() => {
    loadRankings();
  });

  usePullDownRefresh(() => {
    loadRankings();
    Taro.stopPullDownRefresh();
  });

  const loadRankings = () => {
    setTimeout(() => {
      setRankings(mockRankingData.items);
    }, 200);
  };

  const stats = useMemo(() => {
    return {
      showings: mockRankingData.totalViewings,
      deals: mockRankingData.totalDeals,
      conversion: mockRankingData.avgConversionRate,
      pending: mockRankingData.totalPendingFollowUps
    };
  }, []);

  const topThree = useMemo(() => rankings.slice(0, 3), [rankings]);
  const restRankings = useMemo(() => rankings.slice(3), [rankings]);

  const pendingFollowups = useMemo(() => {
    return mockCustomers
      .filter(c => (c.status as string) === 'pending_followup' || c.status === 'pending')
      .filter(c => isWithinDays(c.nextContactAt, 2))
      .slice(0, 3)
      .map(c => ({
        id: c.id,
        name: c.name,
        budget: `预算${c.budgetMin / 1000}-${c.budgetMax / 1000}k · ${c.roommates}人合租`,
        nextContactAt: c.nextContactAt
      }));
  }, []);

  const handlePeriodChange = () => {
    const periods: Period[] = ['week', 'month', 'year'];
    const currentIdx = periods.indexOf(period);
    const nextIdx = (currentIdx + 1) % periods.length;
    setPeriod(periods[nextIdx]);
  };

  const handleFollowUp = (customerId: string) => {
    Taro.showToast({ title: '进入客户详情', icon: 'none' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <Text className={styles.title}>门店排行</Text>
          <Button className={styles.periodBtn} onClick={handlePeriodChange}>
            <Text className={styles.periodBtnText}>📅 {periodLabels[period]}</Text>
          </Button>
        </View>
        <View className={styles.statsGrid}>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.showings}</Text>
            <Text className={styles.statLabel}>带看量</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.deals}</Text>
            <Text className={styles.statLabel}>成交量</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>
              {stats.conversion}
              <Text className={styles.statSuffix}>%</Text>
            </Text>
            <Text className={styles.statLabel}>转化率</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待跟进</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.rankCard}>
          <View className={styles.rankCardHeader}>
            <View>
              <Text className={styles.rankCardTitle}>经纪人排行榜</Text>
              <Text className={styles.rankCardSubtitle}>  按成交额排序</Text>
            </View>
          </View>

          <View className={styles.podium}>
            {topThree[1] && (
              <View className={classnames(styles.podiumItem, styles.podiumItemSecond)}>
                <View className={styles.podiumAvatar}>
                  <Image
                    src={topThree[1].avatar}
                    style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                    mode='aspectFill'
                  />
                  <View className={styles.podiumRank}>
                    <Text className={styles.podiumRankText}>2</Text>
                  </View>
                </View>
                <Text className={styles.podiumName}>{topThree[1].agentName}</Text>
                <Text className={styles.podiumDealCount}>成交{topThree[1].dealCount}单</Text>
                <View>
                  <Text className={styles.podiumAmount}>{(topThree[1].dealAmount / 10000).toFixed(1)}</Text>
                  <Text className={styles.podiumAmountUnit}>万</Text>
                </View>
              </View>
            )}

            {topThree[0] && (
              <View className={classnames(styles.podiumItem, styles.podiumItemFirst)}>
                <View className={styles.podiumAvatar}>
                  <Image
                    src={topThree[0].avatar}
                    style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                    mode='aspectFill'
                  />
                  <View className={styles.podiumRank}>
                    <Text className={styles.podiumRankText}>1</Text>
                  </View>
                </View>
                <Text className={styles.podiumName}>{topThree[0].agentName}</Text>
                <Text className={styles.podiumDealCount}>成交{topThree[0].dealCount}单</Text>
                <View>
                  <Text className={styles.podiumAmount}>{(topThree[0].dealAmount / 10000).toFixed(1)}</Text>
                  <Text className={styles.podiumAmountUnit}>万</Text>
                </View>
              </View>
            )}

            {topThree[2] && (
              <View className={classnames(styles.podiumItem, styles.podiumItemThird)}>
                <View className={styles.podiumAvatar}>
                  <Image
                    src={topThree[2].avatar}
                    style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                    mode='aspectFill'
                  />
                  <View className={styles.podiumRank}>
                    <Text className={styles.podiumRankText}>3</Text>
                  </View>
                </View>
                <Text className={styles.podiumName}>{topThree[2].agentName}</Text>
                <Text className={styles.podiumDealCount}>成交{topThree[2].dealCount}单</Text>
                <View>
                  <Text className={styles.podiumAmount}>{(topThree[2].dealAmount / 10000).toFixed(1)}</Text>
                  <Text className={styles.podiumAmountUnit}>万</Text>
                </View>
              </View>
            )}
          </View>

          <View className={styles.rankList}>
            {restRankings.map((item, idx) => {
              const rank = idx + 4;
              const isTop = rank <= 5;
              return (
                <View key={item.agentId} className={styles.rankListItem}>
                  <View className={classnames(
                    styles.rankNum,
                    isTop && styles.rankNumTop
                  )}>
                    <Text className={classnames(
                      styles.rankNumText,
                      isTop && styles.rankNumTopText
                    )}>{rank}</Text>
                  </View>
                  <View className={styles.rankAvatar}>
                    <Image
                      src={item.avatar}
                      style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                      mode='aspectFill'
                    />
                  </View>
                  <View className={styles.rankInfo}>
                    <Text className={styles.rankName}>{item.agentName}</Text>
                    <View className={styles.rankMeta}>
                      <Text className={styles.rankMetaItem}>
                        带看 <Text className={styles.rankMetaValue}>{item.viewingCount}</Text>
                      </Text>
                      <Text className={styles.rankMetaItem}>
                        成交 <Text className={styles.rankMetaValue}>{item.dealCount}</Text>
                      </Text>
                      <Text className={styles.rankMetaItem}>
                        客户 <Text className={styles.rankMetaValue}>{item.pendingFollowUps}</Text>
                      </Text>
                    </View>
                  </View>
                  <View className={styles.rankRight}>
                    <Text className={styles.rankConversion}>{item.conversionRate}%</Text>
                    <View>
                      <Text className={styles.rankAmount}>{(item.dealAmount / 10000).toFixed(1)}</Text>
                      <Text className={styles.rankAmountUnit}>万</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {pendingFollowups.length > 0 && (
          <View className={styles.pendingSection}>
            <View className={styles.pendingHeader}>
              <Text className={styles.pendingTitle}>⏰ 紧急跟进提醒</Text>
              <Text className={styles.pendingCount}>{pendingFollowups.length}位客户</Text>
            </View>
            <View className={styles.pendingList}>
              {pendingFollowups.map((item) => (
                <View key={item.id} className={styles.pendingItem}>
                  <View className={styles.pendingAvatar}>
                    <Image
                      src={`https://picsum.photos/seed/c${item.id}/80/80`}
                      style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                      mode='aspectFill'
                    />
                  </View>
                  <View className={styles.pendingInfo}>
                    <Text className={styles.pendingName}>{item.name}</Text>
                    <Text className={styles.pendingDesc}>{item.budget}</Text>
                  </View>
                  <Button className={styles.pendingBtn} onClick={() => handleFollowUp(item.id)}>
                    <Text className={styles.pendingBtnText}>跟进</Text>
                  </Button>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default RankingPage;
