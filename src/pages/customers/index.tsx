import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import CustomerCard from '@/components/CustomerCard';
import type { Customer, CustomerStatus } from '@/types';
import { mockCustomers, statusLabels } from '@/data/customers';
import { isWithinDays } from '@/utils';

const allTabs: { key: 'all' | CustomerStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待跟进' },
  { key: 'viewing', label: '看房中' },
  { key: 'negotiating', label: '洽谈中' },
  { key: 'dealed', label: '已成交' },
  { key: 'lost', label: '已流失' }
];

const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | CustomerStatus>('all');

  useDidShow(() => {
    loadCustomers();
  });

  usePullDownRefresh(() => {
    loadCustomers();
    Taro.stopPullDownRefresh();
  });

  const loadCustomers = () => {
    setTimeout(() => {
      setCustomers(mockCustomers);
    }, 200);
  };

  const filteredCustomers = useMemo(() => {
    let list = customers;
    if (activeTab !== 'all') {
      list = list.filter(c => c.status === activeTab);
    }
    list = [...list].sort((a, b) => {
      const aUrgent = a.status === 'pending' && isWithinDays(a.nextContactAt, 2) ? 0 : 1;
      const bUrgent = b.status === 'pending' && isWithinDays(b.nextContactAt, 2) ? 0 : 1;
      if (aUrgent !== bUrgent) return aUrgent - bUrgent;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [customers, activeTab]);

  const urgentCustomers = useMemo(() => {
    return customers.filter(
      c => c.status === 'pending' && isWithinDays(c.nextContactAt, 2)
    );
  }, [customers]);

  const stats = useMemo(() => {
    return {
      total: customers.length,
      pending: customers.filter(c => c.status === 'pending').length,
      viewing: customers.filter(c => c.status === 'viewing').length,
      dealed: customers.filter(c => c.status === 'dealed').length,
      urgent: urgentCustomers.length
    };
  }, [customers, urgentCustomers]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: customers.length };
    (['pending', 'viewing', 'negotiating', 'dealed', 'lost'] as CustomerStatus[]).forEach(s => {
      counts[s] = customers.filter(c => c.status === s).length;
    });
    return counts;
  }, [customers]);

  const handleSearch = () => {
    Taro.showToast({ title: '搜索功能', icon: 'none' });
  };

  const handleAdd = () => {
    Taro.showToast({ title: '新增客户', icon: 'none' });
  };

  const handleCallUrgent = () => {
    Taro.showToast({ title: `${urgentCustomers.length}位待跟进客户`, icon: 'none' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTitle}>
          <Text className={styles.title}>客户跟进</Text>
          <View className={styles.headerActions}>
            <Button className={styles.searchBtn} onClick={handleSearch}>
              <Text className={styles.searchIcon}>🔍</Text>
            </Button>
            <Button className={styles.addBtn} onClick={handleAdd}>
              <Text className={styles.addBtnText}>+ 新增</Text>
            </Button>
          </View>
        </View>
        <View className={styles.statsRow}>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.total}</Text>
            <Text className={styles.statLabel}>全部客户</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待跟进</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.viewing}</Text>
            <Text className={styles.statLabel}>看房中</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.dealed}</Text>
            <Text className={styles.statLabel}>已成交</Text>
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

      {urgentCustomers.length > 0 && (
        <View className={styles.urgentSection} onClick={handleCallUrgent}>
          <Text className={styles.urgentTitle}>⚠️ {urgentCustomers.length}位客户需紧急跟进</Text>
          <Text className={styles.urgentDesc}>请在2天内联系以下客户，避免流失</Text>
        </View>
      )}

      <ScrollView scrollY className={styles.content}>
        <View className={styles.listContainer}>
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <CustomerCard key={customer.id} customer={customer} />
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>👥</Text>
              <Text className={styles.emptyTitle}>暂无客户</Text>
              <Text className={styles.emptyDesc}>点击右上角"新增"按钮添加客户</Text>
            </View>
          )}
          {filteredCustomers.length > 0 && (
            <View className={styles.loadingMore}>
              <Text>共 {filteredCustomers.length} 位客户</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default CustomersPage;
