import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView, Textarea, Input } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import CustomerCard from '@/components/CustomerCard';
import type { Customer, CustomerStatus, FollowUp } from '@/types';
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

const evalQuickOptions = [
  '客户意向很强',
  '预算匹配度高',
  '需要和家人商量',
  '要再对比几套',
  '对价格敏感',
  '看重距离和安全',
  '意向较弱再观察'
];

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function addDaysStr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const dateQuickOptions = [
  { value: addDaysStr(1), label: '明天' },
  { value: addDaysStr(2), label: '后天' },
  { value: addDaysStr(3), label: '3天后' },
  { value: addDaysStr(7), label: '1周后' },
  { value: addDaysStr(14), label: '2周后' }
];

const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | CustomerStatus>('all');

  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null);
  const [fuContent, setFuContent] = useState('');
  const [fuEvaluation, setFuEvaluation] = useState('');
  const [fuNextDate, setFuNextDate] = useState(addDaysStr(3));
  const [fuNote, setFuNote] = useState('');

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

  const handleOpenFollowUp = (customer: Customer) => {
    setCurrentCustomer(customer);
    setFuContent('');
    setFuEvaluation('');
    setFuNextDate(addDaysStr(3));
    setFuNote('');
    setShowFollowUpModal(true);
  };

  const toggleEvalOption = (opt: string) => {
    setFuEvaluation(prev => prev === opt ? '' : opt);
  };

  const isFormValid = fuContent.trim().length > 0;

  const handleSubmitFollowUp = () => {
    if (!currentCustomer || !isFormValid) {
      Taro.showToast({ title: '请填写跟进内容', icon: 'none' });
      return;
    }

    const newFollowUp: FollowUp = {
      id: `followup_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      date: todayStr(),
      content: fuContent.trim(),
      evaluation: fuEvaluation.trim() || undefined
    };

    setCustomers(prev => prev.map(c => {
      if (c.id !== currentCustomer.id) return c;
      return {
        ...c,
        followUps: [...c.followUps, newFollowUp],
        lastContactAt: `${todayStr()} ${new Date().toTimeString().slice(0, 5)}`,
        nextContactAt: fuNextDate,
        note: fuNote.trim() || c.note
      };
    }));

    setShowFollowUpModal(false);
    setCurrentCustomer(null);
    Taro.showToast({ title: '跟进记录已保存', icon: 'success' });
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
              <CustomerCard
                key={customer.id}
                customer={customer}
                onAddFollowUp={handleOpenFollowUp}
              />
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

      {showFollowUpModal && currentCustomer && (
        <View className={styles.mask} onClick={() => setShowFollowUpModal(false)}>
          <View className={styles.modal} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <View style={{ display: 'flex', alignItems: 'center' }}>
                <Text className={styles.modalTitle}>📝 新增跟进</Text>
                <Text className={styles.customerChip}>{currentCustomer.name}</Text>
              </View>
              <View className={styles.modalClose} onClick={() => setShowFollowUpModal(false)}>
                <Text>✕</Text>
              </View>
            </View>
            <ScrollView scrollY className={styles.modalContent}>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>💬 跟进内容 *</Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>记录本次沟通的主要内容</Text>
                  <Textarea
                    className={styles.formTextarea}
                    placeholder='例如：客户昨天下午看了东校区2套房源，对3楼朝南两室一厅意向较强，晚上和父母商量后再给答复...'
                    value={fuContent}
                    onInput={(e) => setFuContent(e.detail.value)}
                    maxlength={800}
                  />
                </View>
              </View>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>💡 看房评价（选填）</Text>
                <View className={styles.selectRow}>
                  <View className={styles.selectOptions}>
                    {evalQuickOptions.map(opt => (
                      <View
                        key={opt}
                        className={classnames(
                          styles.selectOption,
                          fuEvaluation === opt && styles.selectOptionActive
                        )}
                        onClick={() => toggleEvalOption(opt)}
                      >
                        <Text className={styles.selectOptionText}>{opt}</Text>
                      </View>
                    ))}
                  </View>
                  <View className={styles.formRow} style={{ marginBottom: 0 }}>
                    <Text className={styles.formLabel}>或自定义评价内容</Text>
                    <Input
                      className={styles.formInput}
                      placeholder='输入您的看房评价...'
                      value={fuEvaluation && !evalQuickOptions.includes(fuEvaluation) ? fuEvaluation : ''}
                      onInput={(e) => setFuEvaluation(e.detail.value)}
                      maxlength={100}
                    />
                  </View>
                </View>
              </View>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>📅 下次联系时间</Text>
                <View className={styles.quickDateRow}>
                  {dateQuickOptions.map(opt => (
                    <View
                      key={opt.value}
                      className={classnames(
                        styles.quickDateBtn,
                        fuNextDate === opt.value && styles.quickDateBtnActive
                      )}
                      onClick={() => setFuNextDate(opt.value)}
                    >
                      <Text>{opt.label}</Text>
                    </View>
                  ))}
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>指定日期（YYYY-MM-DD）</Text>
                  <Input
                    className={styles.formInput}
                    type='text'
                    placeholder='如：2025-01-15'
                    value={fuNextDate}
                    onInput={(e) => setFuNextDate(e.detail.value)}
                  />
                </View>
              </View>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>📌 备注（选填）</Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>其他需要记录的信息</Text>
                  <Textarea
                    className={styles.formTextarea}
                    placeholder='例如：客户本周末会和父母一起再来门店...'
                    value={fuNote}
                    onInput={(e) => setFuNote(e.detail.value)}
                    maxlength={300}
                  />
                </View>
              </View>
            </ScrollView>
            <View className={styles.modalFooter}>
              <Button className={styles.cancelBtn} onClick={() => setShowFollowUpModal(false)}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </Button>
              <Button
                className={classnames(styles.confirmBtn, !isFormValid && styles.confirmBtnDisabled)}
                onClick={handleSubmitFollowUp}
              >
                <Text className={styles.confirmBtnText}>保存跟进记录</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default CustomersPage;
