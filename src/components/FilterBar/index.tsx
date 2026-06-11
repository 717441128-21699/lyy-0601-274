import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import Tag from '@/components/Tag';
import type { CampusType, HouseType, OrientationType } from '@/types';
import {
  campusOptions,
  houseTypeOptions,
  orientationOptions,
  priceRangeOptions,
  distanceOptions,
  checkInQuickOptions,
  checkInMonthOptions,
  type CheckInFilter
} from '@/data/houses';

export interface FilterState {
  campus: CampusType | null;
  priceRange: [number, number] | null;
  houseType: HouseType | null;
  maxDistance: number | null;
  orientation: OrientationType | null;
  checkIn: CheckInFilter;
}

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  className?: string;
}

type FilterType = 'campus' | 'price' | 'houseType' | 'distance' | 'orientation' | 'checkIn';

const FilterBar: React.FC<FilterBarProps> = ({ filters, onChange, className }) => {
  const [activeFilter, setActiveFilter] = useState<FilterType | null>(null);

  const monthOptions = useMemo(() => checkInMonthOptions(), []);

  const toggleFilter = (type: FilterType) => {
    setActiveFilter(activeFilter === type ? null : type);
  };

  const getActiveCount = (): number => {
    let count = 0;
    if (filters.campus) count++;
    if (filters.priceRange) count++;
    if (filters.houseType) count++;
    if (filters.maxDistance) count++;
    if (filters.orientation) count++;
    if (filters.checkIn) count++;
    return count;
  };

  const activeCount = getActiveCount();

  const getCheckInLabel = (): string => {
    if (!filters.checkIn) return '入住';
    if (filters.checkIn.type === 'quick') {
      const match = checkInQuickOptions.find(o => o.value === filters.checkIn!.value);
      return match ? match.label.replace(/^[🟢📅📆] /, '') : '入住';
    }
    const match = monthOptions.find(o => o.value === filters.checkIn!.value);
    return match ? match.label : '入住';
  };

  const getFilterLabel = (type: FilterType): string => {
    switch (type) {
      case 'campus': return filters.campus || '校区';
      case 'price': return filters.priceRange ? '价格' : '价格';
      case 'houseType': return filters.houseType || '户型';
      case 'distance': return filters.maxDistance ? '距离' : '距离';
      case 'orientation': return filters.orientation || '朝向';
      case 'checkIn': return getCheckInLabel();
    }
  };

  const isFilterActive = (type: FilterType): boolean => {
    switch (type) {
      case 'campus': return !!filters.campus;
      case 'price': return !!filters.priceRange;
      case 'houseType': return !!filters.houseType;
      case 'distance': return !!filters.maxDistance;
      case 'orientation': return !!filters.orientation;
      case 'checkIn': return !!filters.checkIn;
    }
  };

  const resetAll = () => {
    onChange({
      campus: null, priceRange: null, houseType: null, maxDistance: null,
      orientation: null, checkIn: null
    });
  };

  const resetFilter = (type: FilterType) => {
    const newFilters = { ...filters };
    switch (type) {
      case 'campus': newFilters.campus = null; break;
      case 'price': newFilters.priceRange = null; break;
      case 'houseType': newFilters.houseType = null; break;
      case 'distance': newFilters.maxDistance = null; break;
      case 'orientation': newFilters.orientation = null; break;
      case 'checkIn': newFilters.checkIn = null; break;
    }
    onChange(newFilters);
  };

  const selectCampus = (campus: CampusType) => {
    onChange({ ...filters, campus: filters.campus === campus ? null : campus });
  };

  const selectPrice = (range: [number, number]) => {
    const isSame = filters.priceRange &&
      filters.priceRange[0] === range[0] &&
      filters.priceRange[1] === range[1];
    onChange({ ...filters, priceRange: isSame ? null : range });
  };

  const selectHouseType = (type: HouseType) => {
    onChange({ ...filters, houseType: filters.houseType === type ? null : type });
  };

  const selectDistance = (distance: number) => {
    onChange({ ...filters, maxDistance: filters.maxDistance === distance ? null : distance });
  };

  const selectOrientation = (orientation: OrientationType) => {
    onChange({ ...filters, orientation: filters.orientation === orientation ? null : orientation });
  };

  const selectQuickCheckIn = (value: 'today' | 'week' | 'month') => {
    const isSame = filters.checkIn &&
      filters.checkIn.type === 'quick' &&
      filters.checkIn.value === value;
    onChange({
      ...filters,
      checkIn: isSame ? null : { type: 'quick', value }
    });
  };

  const selectMonthCheckIn = (value: string) => {
    const isSame = filters.checkIn &&
      filters.checkIn.type === 'month' &&
      filters.checkIn.value === value;
    onChange({
      ...filters,
      checkIn: isSame ? null : { type: 'month', value }
    });
  };

  return (
    <View className={classnames(styles.container, className)}>
      <ScrollView scrollX className={styles.filtersScroll} enhanced showScrollbar={false}>
        <View className={styles.filtersRow}>
          {(['campus', 'price', 'houseType', 'distance', 'orientation', 'checkIn'] as FilterType[]).map((type) => (
            <View
              key={type}
              className={classnames(
                styles.filterItem,
                activeFilter === type && styles.filterActive,
                isFilterActive(type) && styles.filterSelected
              )}
              onClick={() => toggleFilter(type)}
            >
              <Text className={classnames(
                styles.filterLabel,
                isFilterActive(type) && styles.filterLabelSelected
              )}>
                {getFilterLabel(type)}
              </Text>
              <Text className={classnames(
                styles.filterArrow,
                activeFilter === type && styles.filterArrowUp
              )}>▼</Text>
            </View>
          ))}
          {activeCount > 0 && (
            <View className={styles.resetBtn} onClick={resetAll}>
              <Text className={styles.resetText}>重置</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {activeCount > 0 && (
        <View className={styles.activeBadge}>
          <Text className={styles.activeBadgeText}>{activeCount}</Text>
        </View>
      )}

      {activeFilter && (
        <View className={styles.dropdown}>
          <ScrollView scrollY className={styles.dropdownScroll}>
            {activeFilter === 'campus' && (
              <View className={styles.optionsGrid}>
                {campusOptions.map((option) => (
                  <View
                    key={option}
                    className={classnames(
                      styles.optionItem,
                      filters.campus === option && styles.optionActive
                    )}
                    onClick={() => selectCampus(option)}
                  >
                    <Text className={styles.optionText}>{option}</Text>
                  </View>
                ))}
              </View>
            )}

            {activeFilter === 'price' && (
              <View className={styles.optionsGrid}>
                {priceRangeOptions.map((option) => (
                  <View
                    key={option.label}
                    className={classnames(
                      styles.optionItem,
                      filters.priceRange &&
                      filters.priceRange[0] === option.value[0] &&
                      filters.priceRange[1] === option.value[1] &&
                      styles.optionActive
                    )}
                    onClick={() => selectPrice(option.value)}
                  >
                    <Text className={styles.optionText}>{option.label}</Text>
                  </View>
                ))}
              </View>
            )}

            {activeFilter === 'houseType' && (
              <View className={styles.optionsGrid}>
                {houseTypeOptions.map((option) => (
                  <View
                    key={option}
                    className={classnames(
                      styles.optionItem,
                      filters.houseType === option && styles.optionActive
                    )}
                    onClick={() => selectHouseType(option)}
                  >
                    <Text className={styles.optionText}>{option}</Text>
                  </View>
                ))}
              </View>
            )}

            {activeFilter === 'distance' && (
              <View className={styles.optionsGrid}>
                {distanceOptions.map((option) => (
                  <View
                    key={option.value}
                    className={classnames(
                      styles.optionItem,
                      filters.maxDistance === option.value && styles.optionActive
                    )}
                    onClick={() => selectDistance(option.value)}
                  >
                    <Text className={styles.optionText}>{option.label}</Text>
                  </View>
                ))}
              </View>
            )}

            {activeFilter === 'orientation' && (
              <View className={styles.optionsGrid}>
                {orientationOptions.map((option) => (
                  <View
                    key={option}
                    className={classnames(
                      styles.optionItem,
                      filters.orientation === option && styles.optionActive
                    )}
                    onClick={() => selectOrientation(option)}
                  >
                    <Text className={styles.optionText}>{option}</Text>
                  </View>
                ))}
              </View>
            )}

            {activeFilter === 'checkIn' && (
              <View>
                <View className={styles.filterGroupTitle}>
                  <Text>快速筛选</Text>
                </View>
                <View className={styles.optionsGrid}>
                  {checkInQuickOptions.map((option) => (
                    <View
                      key={`quick-${option.value}`}
                      className={classnames(
                        styles.optionItem,
                        filters.checkIn &&
                        filters.checkIn.type === 'quick' &&
                        filters.checkIn.value === option.value &&
                        styles.optionActive
                      )}
                      onClick={() => selectQuickCheckIn(option.value)}
                    >
                      <Text className={styles.optionText}>{option.label}</Text>
                    </View>
                  ))}
                </View>
                <View className={styles.filterGroupTitle}>
                  <Text>指定月份</Text>
                </View>
                <View className={styles.optionsGrid}>
                  {monthOptions.map((option) => (
                    <View
                      key={`month-${option.value}`}
                      className={classnames(
                        styles.optionItem,
                        filters.checkIn &&
                        filters.checkIn.type === 'month' &&
                        filters.checkIn.value === option.value &&
                        styles.optionActive
                      )}
                      onClick={() => selectMonthCheckIn(option.value)}
                    >
                      <Text className={styles.optionText}>{option.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

export default FilterBar;
