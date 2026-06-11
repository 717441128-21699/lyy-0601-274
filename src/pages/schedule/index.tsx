import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import ScheduleCard from '@/components/ScheduleCard';
import type { Schedule, ScheduleStatus } from '@/types';
import { mockSchedules } from '@/data/schedules';
import { getRelativeDateLabel, getWeekday, isToday, isTomorrow } from '@/utils';

const allTabs: { key: 'all' | ScheduleStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待确认' },
  { key: 'confirmed', label: '已到场' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' }
];

function getNextDays(count: number): { date: string; label: string; weekday: string; isToday: boolean; isTomorrow: boolean }[] {
  const result = [];
  for (let i = 0; i < count; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    result.push({
      date: dateStr,
      label: getRelativeDateLabel(dateStr),
      weekday: getWeekday(dateStr),
      isToday: isToday(dateStr),
      isTomorrow: isTomorrow(dateStr)
    });
  }
  return result;
}

const SchedulePage: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | ScheduleStatus>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const nextDays = useMemo(() => getNextDays(5), []);

  useDidShow(() => {
    loadSchedules();
  });

  usePullDownRefresh(() => {
    loadSchedules();
    Taro.stopPullDownRefresh();
  });

  const loadSchedules = () => {
    setTimeout(() => {
      setSchedules(mockSchedules);
    }, 200);
  };

  const filteredSchedules = useMemo(() => {
    let list = schedules;
    if (activeTab !== 'all') {
      list = list.filter(s => s.status === activeTab);
    }
    if (selectedDate) {
      list = list.filter(s => s.date === selectedDate);
    }
    list = [...list].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
    return list;
  }, [schedules, activeTab, selectedDate]);

  const stats = useMemo(() => {
    return {
      today: schedules.filter(s => isToday(s.date)).length,
      pending: schedules.filter(s => s.status === 'pending').length,
      completed: schedules.filter(s => s.status === 'completed').length
    };
  }, [schedules]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: schedules.length };
    (['pending', 'confirmed', 'completed', 'cancelled'] as ScheduleStatus[]).forEach(s => {
      counts[s] = schedules.filter(c => c.status === s).length;
    });
    return counts;
  }, [schedules]);

  const handleRoute = () => {
    Taro.showToast({ title: '一键规划路线中...', icon: 'loading' });
    setTimeout(() => {
      Taro.showToast({ title: '路线已规划完成', icon: 'success' });
    }, 1500);
  };

  const handleAdd = () => {
    Taro.showToast({ title: '新建带看', icon: 'none' });
  };

  const handleConfirm = (id: string) => {
    setSchedules(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'confirmed' as const, arrivedAt: new Date().toTimeString().slice(0, 5) } : s
    ));
    Taro.showToast({ title: '已确认到场', icon: 'success' });
  };

  const handleComplete = (id: string) => {
    setSchedules(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'completed' as const } : s
    ));
    Taro.showToast({ title: '带看已完成', icon: 'success' });
  };

  const handleCancel = (id: string) => {
    Taro.showModal({
      title: '取消带看',
      content: '确定要取消这条带看行程吗？',
      success: (res) => {
        if (res.confirm) {
          setSchedules(prev => prev.map(s =>
            s.id === id ? { ...s, status: 'cancelled' as const, cancelReason: 'customer_cancel' } : s
          ));
          Taro.showToast({ title: '已取消带看', icon: 'none' });
        }
      }
    });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTitle}>
          <Text className={styles.title}>带看行程</Text>
          <View className={styles.headerActions}>
            <Button className={styles.routeBtn} onClick={handleRoute}>
              <Text className={styles.routeBtnText}>🗺️ 排路线</Text>
            </Button>
            <Button className={styles.addBtn} onClick={handleAdd}>
              <Text className={styles.addBtnText}>+ 新建</Text>
            </Button>
          </View>
        </View>
        <View className={styles.statsRow}>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.today}</Text>
            <Text className={styles.statLabel}>今日带看</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待确认</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.completed}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
        </View>
      </View>

      <View className={styles.tabsSection}>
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
              {tabCounts[tab.key] > 0 && tab.key === 'pending' && (
                <View className={styles.tabBadge}>
                  <Text className={styles.tabBadgeText}>{tabCounts[tab.key]}</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      <View className={styles.dateSection}>
        <Text className={styles.dateLabel}>选择日期</Text>
        <View className={styles.dateBtns}>
          <View
            className={classnames(
              styles.dateBtn,
              selectedDate === null && styles.dateBtnActive
            )}
            onClick={() => setSelectedDate(null)}
          >
            <Text className={styles.dateDay}>全部</Text>
            <Text className={styles.dateWeekday}>日期</Text>
          </View>
          {nextDays.map((day) => (
            <View
              key={day.date}
              className={classnames(
                styles.dateBtn,
                selectedDate === day.date && styles.dateBtnActive
              )}
              onClick={() => setSelectedDate(day.date)}
            >
              <Text className={styles.dateDay}>{day.isToday ? '今' : day.isTomorrow ? '明' : day.label.replace('月', '').replace('日', '')}</Text>
              <Text className={styles.dateWeekday}>{day.weekday}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView scrollY className={styles.content}>
        <View className={styles.listContainer}>
          {filteredSchedules.length > 0 ? (
            filteredSchedules.map((schedule) => (
              <ScheduleCard
                key={schedule.id}
                schedule={schedule}
                onConfirm={handleConfirm}
                onComplete={handleComplete}
                onCancel={handleCancel}
              />
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📅</Text>
              <Text className={styles.emptyTitle}>暂无带看行程</Text>
              <Text className={styles.emptyDesc}>点击右上角"新建"按钮创建带看行程</Text>
            </View>
          )}
          {filteredSchedules.length > 0 && (
            <View className={styles.loadingMore}>
              <Text>共 {filteredSchedules.length} 条带看行程</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SchedulePage;
