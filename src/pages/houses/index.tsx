import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import styles from './index.module.scss';
import HouseCard from '@/components/HouseCard';
import FilterBar, { type FilterState } from '@/components/FilterBar';
import type { House } from '@/types';
import { mockHouses } from '@/data/houses';
import { isToday, isThisWeek, isThisMonth, isInMonth } from '@/utils';

const HousesPage: React.FC = () => {
  const [houses, setHouses] = useState<House[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    campus: null,
    priceRange: null,
    houseType: null,
    maxDistance: null,
    orientation: null,
    checkIn: null
  });
  const [isLoading, setIsLoading] = useState(false);

  useDidShow(() => {
    loadHouses();
  });

  usePullDownRefresh(() => {
    loadHouses();
    Taro.stopPullDownRefresh();
  });

  const loadHouses = () => {
    setIsLoading(true);
    setTimeout(() => {
      setHouses(mockHouses);
      setIsLoading(false);
    }, 300);
  };

  const filteredHouses = useMemo(() => {
    return houses.filter((house) => {
      if (filters.campus && house.campus !== filters.campus) return false;
      if (filters.priceRange) {
        if (house.price < filters.priceRange[0] || house.price > filters.priceRange[1]) return false;
      }
      if (filters.houseType && house.houseType !== filters.houseType) return false;
      if (filters.maxDistance && house.distance > filters.maxDistance) return false;
      if (filters.orientation && house.orientation !== filters.orientation) return false;
      if (filters.checkIn) {
        if (filters.checkIn.type === 'quick') {
          switch (filters.checkIn.value) {
            case 'today': if (!isToday(house.checkInDate)) return false; break;
            case 'week': if (!isThisWeek(house.checkInDate)) return false; break;
            case 'month': if (!isThisMonth(house.checkInDate)) return false; break;
          }
        } else if (filters.checkIn.type === 'month') {
          if (!isInMonth(house.checkInDate, filters.checkIn.value)) return false;
        }
      }
      return true;
    });
  }, [houses, filters]);

  const stats = useMemo(() => {
    const keyAvailable = houses.filter(h => h.keyStatus === 'available').length;
    const newThisWeek = houses.filter(h => {
      const date = new Date(h.updatedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return date >= weekAgo;
    }).length;
    return {
      total: houses.length,
      keyAvailable,
      newThisWeek
    };
  }, [houses]);

  const handleSearch = () => {
    Taro.showToast({ title: '搜索功能', icon: 'none' });
  };

  const handleAdd = () => {
    Taro.showToast({ title: '新增房源', icon: 'none' });
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTitle}>
          <Text className={styles.title}>房源管理</Text>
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
            <Text className={styles.statLabel}>全部房源</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.keyAvailable}</Text>
            <Text className={styles.statLabel}>钥匙在店</Text>
          </View>
          <View className={styles.statBox}>
            <Text className={styles.statValue}>{stats.newThisWeek}</Text>
            <Text className={styles.statLabel}>本周新增</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterSection}>
        <FilterBar filters={filters} onChange={handleFilterChange} />
      </View>

      <ScrollView scrollY className={styles.content}>
        <View className={styles.listContainer}>
          {filteredHouses.length > 0 ? (
            filteredHouses.map((house) => (
              <HouseCard key={house.id} house={house} />
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>🏠</Text>
              <Text className={styles.emptyTitle}>暂无匹配房源</Text>
              <Text className={styles.emptyDesc}>
                {isLoading ? '加载中...' : '试试调整筛选条件，或点击上方"新增"按钮添加房源'}
              </Text>
            </View>
          )}
          {filteredHouses.length > 0 && (
            <View className={styles.loadingMore}>
              <Text>共 {filteredHouses.length} 套房源</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default HousesPage;
