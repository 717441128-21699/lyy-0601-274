import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

export interface StatCardProps {
  label: string;
  value: string | number;
  suffix?: string;
  icon?: string;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  trend?: {
    value: number;
    isUp: boolean;
  };
  onClick?: () => void;
  className?: string;
}

const colorMap = {
  primary: styles.colorPrimary,
  secondary: styles.colorSecondary,
  success: styles.colorSuccess,
  warning: styles.colorWarning,
  error: styles.colorError
};

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  suffix,
  icon,
  color = 'primary',
  trend,
  onClick,
  className
}) => {
  return (
    <View
      className={classnames(styles.card, colorMap[color], className)}
      onClick={onClick}
    >
      {icon && (
        <View className={styles.iconWrapper}>
          <Text className={styles.icon}>{icon}</Text>
        </View>
      )}
      <View className={styles.content}>
        <Text className={styles.label}>{label}</Text>
        <View className={styles.valueRow}>
          <Text className={styles.value}>{value}</Text>
          {suffix && <Text className={styles.suffix}>{suffix}</Text>}
        </View>
        {trend && (
          <View className={classnames(
            styles.trend,
            trend.isUp ? styles.trendUp : styles.trendDown
          )}>
            <Text className={styles.trendIcon}>{trend.isUp ? '↑' : '↓'}</Text>
            <Text className={styles.trendValue}>{Math.abs(trend.value)}%</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default StatCard;
