import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { Schedule } from '@/types';
import Tag from '@/components/Tag';
import { statusLabels, cancelReasonLabels } from '@/data/schedules';
import { formatDistance, getRelativeDateLabel, isToday, isTomorrow } from '@/utils';

interface ScheduleCardProps {
  schedule: Schedule;
  onConfirm?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onClick?: (schedule: Schedule) => void;
  className?: string;
}

const ScheduleCard: React.FC<ScheduleCardProps> = ({
  schedule,
  onConfirm,
  onComplete,
  onCancel,
  onClick,
  className
}) => {
  const statusInfo = statusLabels[schedule.status];
  const isTodaySchedule = isToday(schedule.date) || isTomorrow(schedule.date);

  const handleClick = () => {
    if (onClick) {
      onClick(schedule);
    } else {
      Taro.navigateTo({ url: `/pages/scheduleDetail/index?id=${schedule.id}` });
    }
  };

  const handleConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    onConfirm?.(schedule.id);
  };

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onComplete?.(schedule.id);
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCancel?.(schedule.id);
  };

  return (
    <View className={classnames(styles.card, className)} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.dateSection}>
          <View className={classnames(styles.dateBadge, isTodaySchedule && styles.dateHighlight)}>
            <Text className={styles.dateText}>{getRelativeDateLabel(schedule.date)}</Text>
          </View>
          <View className={styles.timeInfo}>
            <Text className={styles.timeText}>{schedule.startTime}-{schedule.endTime}</Text>
            {schedule.routeDistance && (
              <Text className={styles.routeText}>全程{formatDistance(schedule.routeDistance)}</Text>
            )}
          </View>
        </View>
        <Tag text={statusInfo.label} type={
          schedule.status === 'completed' ? 'success' :
          schedule.status === 'cancelled' ? 'default' :
          schedule.status === 'confirmed' ? 'info' : 'warning'
        } size='md' />
      </View>

      <View className={styles.content}>
        <View className={styles.customerRow}>
          <Image
            className={styles.avatar}
            src={schedule.customerAvatar}
            mode='aspectFill'
          />
          <View className={styles.customerInfo}>
            <Text className={styles.customerName}>{schedule.customerName}</Text>
            <View className={styles.meetingPoint}>
              <Text className={styles.meetingIcon}>📍</Text>
              <Text className={styles.meetingText}>{schedule.meetingPoint}</Text>
            </View>
          </View>
          {schedule.arrivedAt && (
            <View className={styles.arrivedBadge}>
              <Text className={styles.arrivedText}>{schedule.arrivedAt} 到场</Text>
            </View>
          )}
        </View>

        <View className={styles.housesSection}>
          <View className={styles.housesHeader}>
            <Text className={styles.housesIcon}>🏠</Text>
            <Text className={styles.housesLabel}>带看房源 ({schedule.houseNames.length}套)</Text>
          </View>
          <View className={styles.housesList}>
            {schedule.houseNames.map((house, idx) => (
              <View key={idx} className={styles.houseItem}>
                <Text className={styles.houseIndex}>{idx + 1}</Text>
                <Text className={styles.houseName}>{house}</Text>
              </View>
            ))}
          </View>
        </View>

        {schedule.notes && (
          <View className={styles.notesSection}>
            <Text className={styles.notesLabel}>📝 备注</Text>
            <Text className={styles.notesText}>{schedule.notes}</Text>
          </View>
        )}

        {schedule.status === 'cancelled' && schedule.cancelReason && (
          <View className={styles.cancelSection}>
            <Text className={styles.cancelLabel}>❌ 取消原因：{cancelReasonLabels[schedule.cancelReason]}</Text>
            {schedule.cancelNote && (
              <Text className={styles.cancelNote}>{schedule.cancelNote}</Text>
            )}
          </View>
        )}

        {schedule.photos.length > 0 && (
          <View className={styles.photosSection}>
            <Text className={styles.photosLabel}>📷 现场照片 ({schedule.photos.length}张)</Text>
            <View className={styles.photosGrid}>
              {schedule.photos.slice(0, 4).map((photo, idx) => (
                <Image
                  key={photo.id}
                  className={styles.photo}
                  src={photo.url}
                  mode='aspectFill'
                />
              ))}
              {schedule.photos.length > 4 && (
                <View className={styles.photoMore}>
                  <Text className={styles.photoMoreText}>+{schedule.photos.length - 4}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>

      {schedule.status !== 'completed' && schedule.status !== 'cancelled' && (
        <View className={styles.actions}>
          <View
            className={classnames(styles.actionBtn, styles.actionSecondary)}
            onClick={handleCancel}
          >
            <Text className={styles.actionBtnTextSecondary}>取消带看</Text>
          </View>
          {schedule.status === 'pending' && (
            <View
              className={classnames(styles.actionBtn, styles.actionPrimary)}
              onClick={handleConfirm}
            >
              <Text className={styles.actionBtnText}>确认到场</Text>
            </View>
          )}
          {schedule.status === 'confirmed' && (
            <View
              className={classnames(styles.actionBtn, styles.actionPrimary)}
              onClick={handleComplete}
            >
              <Text className={styles.actionBtnText}>完成带看</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default ScheduleCard;
