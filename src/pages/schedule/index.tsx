import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView, Image, Textarea } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import ScheduleCard from '@/components/ScheduleCard';
import type { Schedule, ScheduleStatus, CancelReason, SchedulePhoto } from '@/types';
import { mockSchedules, cancelReasonLabels } from '@/data/schedules';
import { getRelativeDateLabel, getWeekday, isToday, isTomorrow } from '@/utils';

const allTabs: { key: 'all' | ScheduleStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待确认' },
  { key: 'confirmed', label: '已到场' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' }
];

const cancelReasonsList: { value: CancelReason; label: string }[] = [
  { value: 'customer_cancel', label: cancelReasonLabels.customer_cancel },
  { value: 'house_rented', label: cancelReasonLabels.house_rented },
  { value: 'time_conflict', label: cancelReasonLabels.time_conflict },
  { value: 'other', label: cancelReasonLabels.other }
];

const samplePhotoIds = [225, 230, 582, 598, 3, 787, 1082, 1015, 1036, 201, 250, 300];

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

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [currentScheduleId, setCurrentScheduleId] = useState<string | null>(null);

  const [completePhotos, setCompletePhotos] = useState<SchedulePhoto[]>([]);
  const [completeNotes, setCompleteNotes] = useState('');

  const [cancelReason, setCancelReason] = useState<CancelReason | null>(null);
  const [cancelNote, setCancelNote] = useState('');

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

  const handleOpenComplete = (id: string) => {
    setCurrentScheduleId(id);
    setCompletePhotos([]);
    setCompleteNotes('');
    setShowCompleteModal(true);
  };

  const handleOpenCancel = (id: string) => {
    setCurrentScheduleId(id);
    setCancelReason(null);
    setCancelNote('');
    setShowCancelModal(true);
  };

  const handleAddPhoto = () => {
    const randomId = samplePhotoIds[Math.floor(Math.random() * samplePhotoIds.length)];
    const newPhoto: SchedulePhoto = {
      id: `photo_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      url: `https://picsum.photos/id/${randomId}/600/400`,
      note: ''
    };
    setCompletePhotos(prev => [...prev, newPhoto]);
    Taro.showToast({ title: '已添加照片', icon: 'success' });
  };

  const handleRemovePhoto = (photoId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompletePhotos(prev => prev.filter(p => p.id !== photoId));
  };

  const handleSubmitComplete = () => {
    if (!currentScheduleId) return;
    setSchedules(prev => prev.map(s =>
      s.id === currentScheduleId
        ? { ...s, status: 'completed' as const, photos: completePhotos, notes: completeNotes || s.notes }
        : s
    ));
    setShowCompleteModal(false);
    setCurrentScheduleId(null);
    Taro.showToast({ title: '带看已完成', icon: 'success' });
  };

  const isCancelValid = cancelReason !== null;

  const handleSubmitCancel = () => {
    if (!currentScheduleId || cancelReason === null) {
      Taro.showToast({ title: '请选择取消原因', icon: 'none' });
      return;
    }
    setSchedules(prev => prev.map(s =>
      s.id === currentScheduleId
        ? { ...s, status: 'cancelled' as const, cancelReason, cancelNote }
        : s
    ));
    setShowCancelModal(false);
    setCurrentScheduleId(null);
    Taro.showToast({ title: '已取消带看', icon: 'none' });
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
                onComplete={handleOpenComplete}
                onCancel={handleOpenCancel}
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

      {showCompleteModal && (
        <View className={styles.mask} onClick={() => setShowCompleteModal(false)}>
          <View className={styles.modal} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>✅ 完成带看</Text>
              <View className={styles.modalClose} onClick={() => setShowCompleteModal(false)}>
                <Text>✕</Text>
              </View>
            </View>
            <ScrollView scrollY className={styles.modalContent}>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>📷 现场照片</Text>
                <View className={styles.photosUploadSection}>
                  <View className={styles.photosGrid}>
                    {completePhotos.map(photo => (
                      <View key={photo.id} className={styles.photoItem}>
                        <Image className={styles.photoImage} src={photo.url} mode='aspectFill' />
                        <View className={styles.photoRemove} onClick={(e) => handleRemovePhoto(photo.id, e)}>
                          <Text>✕</Text>
                        </View>
                      </View>
                    ))}
                    {completePhotos.length < 9 && (
                      <View className={styles.photoAddBtn} onClick={handleAddPhoto}>
                        <Text className={styles.photoAddIcon}>+</Text>
                        <Text className={styles.photoAddText}>添加</Text>
                      </View>
                    )}
                  </View>
                  {completePhotos.length > 0 && (
                    <Text className={styles.formLabel} style={{ marginTop: '16rpx' }}>已添加 {completePhotos.length} 张照片（最多9张）</Text>
                  )}
                </View>
              </View>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>📝 带看备注</Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>填写带看过程中的重要信息</Text>
                  <Textarea
                    className={styles.formTextarea}
                    placeholder='例如：客户对3号房源意向较强，希望和家人再商量；客户对卫生间干净程度不太满意...'
                    value={completeNotes}
                    onInput={(e) => setCompleteNotes(e.detail.value)}
                    maxlength={500}
                  />
                </View>
              </View>
            </ScrollView>
            <View className={styles.modalFooter}>
              <Button className={styles.cancelBtn} onClick={() => setShowCompleteModal(false)}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </Button>
              <Button className={styles.confirmBtn} onClick={handleSubmitComplete}>
                <Text className={styles.confirmBtnText}>确认完成带看</Text>
              </Button>
            </View>
          </View>
        </View>
      )}

      {showCancelModal && (
        <View className={styles.mask} onClick={() => setShowCancelModal(false)}>
          <View className={styles.modal} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>❌ 取消带看</Text>
              <View className={styles.modalClose} onClick={() => setShowCancelModal(false)}>
                <Text>✕</Text>
              </View>
            </View>
            <ScrollView scrollY className={styles.modalContent}>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>📋 取消原因</Text>
                <View className={styles.selectRow}>
                  <View className={styles.selectOptions}>
                    {cancelReasonsList.map(reason => (
                      <View
                        key={reason.value}
                        className={classnames(
                          styles.selectOption,
                          cancelReason === reason.value && styles.selectOptionActive
                        )}
                        onClick={() => setCancelReason(reason.value)}
                      >
                        <Text className={styles.selectOptionText}>{reason.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>💬 补充说明</Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>请详细说明取消原因（选填）</Text>
                  <Textarea
                    className={styles.formTextarea}
                    placeholder='例如：客户临时有考试改到下周三；房源被其他中介抢先签约了...'
                    value={cancelNote}
                    onInput={(e) => setCancelNote(e.detail.value)}
                    maxlength={300}
                  />
                </View>
              </View>
            </ScrollView>
            <View className={styles.modalFooter}>
              <Button className={styles.cancelBtn} onClick={() => setShowCancelModal(false)}>
                <Text className={styles.cancelBtnText}>再想想</Text>
              </Button>
              <Button
                className={classnames(styles.confirmBtn, !isCancelValid && styles.confirmBtnDisabled)}
                onClick={handleSubmitCancel}
              >
                <Text className={styles.confirmBtnText}>确认取消带看</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default SchedulePage;
