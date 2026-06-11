import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import DealCard from '@/components/DealCard';
import type { Deal, ContractStatus } from '@/types';
import { mockDeals } from '@/data/deals';
import { formatCurrency } from '@/utils';

const allTabs: { key: 'all' | ContractStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'draft', label: '草稿' },
  { key: 'landlord_confirmed', label: '房东确认' },
  { key: 'signed', label: '已签约' },
  { key: 'deposit_paid', label: '已收押金' },
  { key: 'completed', label: '已完成' }
];

const DealsPage: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | ContractStatus>('all');

  useDidShow(() => {
    loadDeals();
  });

  usePullDownRefresh(() => {
    loadDeals();
    Taro.stopPullDownRefresh();
  });

  const loadDeals = () => {
    setTimeout(() => {
      setDeals(mockDeals);
    }, 200);
  };

  const filteredDeals = useMemo(() => {
    let list = deals;
    if (activeTab !== 'all') {
      list = list.filter(d => d.contractStatus === activeTab);
    }
    list = [...list].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return list;
  }, [deals, activeTab]);

  const stats = useMemo(() => {
    const totalAmount = deals.reduce((sum, d) => sum + d.dealAmount, 0);
    const pendingConfirm = deals.filter(d => !d.landlordConfirmed).length;
    return {
      total: deals.length,
      thisMonth: deals.length,
      completed: deals.filter(d => d.contractStatus === 'completed').length,
      pending: pendingConfirm,
      totalAmount
    };
  }, [deals]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: deals.length };
    (['draft', 'landlord_confirmed', 'signed', 'deposit_paid', 'completed'] as ContractStatus[]).forEach(s => {
      counts[s] = deals.filter(d => d.contractStatus === s).length;
    });
    return counts;
  }, [deals]);

  const handleExport = () => {
    Taro.showToast({ title: '导出报表中...', icon: 'loading' });
    setTimeout(() => {
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  };

  const handleAdd = () => {
    Taro.showToast({ title: '登记成交', icon: 'none' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTitle}>
          <Text className={styles.title}>成交登记</Text>
          <View className={styles.headerActions}>
            <Button className={styles.exportBtn} onClick={handleExport}>
              <Text className={styles.exportBtnText}>📊 报表</Text>
            </Button>
            <Button className={styles.addBtn} onClick={handleAdd}>
              <Text className={styles.addBtnText}>+ 登记</Text>
            </Button>
          </View>
        </View>
        <View className={styles.statsRow}>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.total}</Text>
            <Text className={styles.statLabel}>本月成交</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.completed}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待确认</Text>
          </View>
        </View>
      </View>

      <View className={styles.tabsSection}>
        <ScrollView scrollX className={styles.tabsScroll} enhanced showScrollbar={false}>
          <View className={styles.tabsRow}>
            {allTabs.map(tab => (
              <View
                key={tab.key}
                className={classnames(
                  styles.tabItem,
                  activeTab === tab.key && styles.tabItemActive
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                <Text className={styles.tabText}>{tab.label}</Text>
                {tabCounts[tab.key] > 0 && (
                  <View className={styles.tabBadge}>
                    <Text className={styles.tabBadgeText}>{tabCounts[tab.key]}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <View className={styles.summarySection}>
        <Text className={styles.summaryLabel}>本月成交总额</Text>
        <View>
          <Text className={styles.summaryValue}>{formatCurrency(stats.totalAmount)}</Text>
          <Text className={styles.summaryUnit}></Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.content}>
        <View className={styles.listContainer}>
          {filteredDeals.length > 0 ? (
            filteredDeals.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📝</Text>
              <Text className={styles.emptyTitle}>暂无成交记录</Text>
              <Text className={styles.emptyDesc}>点击右上角"登记"按钮创建成交记录</Text>
            </View>
          )}
          {filteredDeals.length > 0 && (
            <View className={styles.loadingMore}>
              <Text>共 {filteredDeals.length} 条成交记录</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default DealsPage;
