import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView, Input, Textarea } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import DealCard from '@/components/DealCard';
import type { Deal, ContractStatus } from '@/types';
import { mockDeals, mockCustomers, mockHouses, mockAgents } from '@/data';
import { formatCurrency } from '@/utils';

const allTabs: { key: 'all' | ContractStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'draft', label: '草稿' },
  { key: 'landlord_confirmed', label: '房东确认' },
  { key: 'signed', label: '已签约' },
  { key: 'deposit_paid', label: '已收押金' },
  { key: 'completed', label: '已完成' }
];

const statusOptions: { value: ContractStatus; label: string }[] = [
  { value: 'draft', label: '📝 草稿' },
  { value: 'landlord_confirmed', label: '✅ 房东确认' },
  { value: 'signed', label: '✍️ 已签约' },
  { value: 'deposit_paid', label: '💰 已收押金' },
  { value: 'completed', label: '🎉 已完成' }
];

const todayStr = () => new Date().toISOString().split('T')[0];
const addMonthsStr = (months: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
};

interface DealFormState {
  customerId: string;
  customerName: string;
  customerPhone: string;
  houseId: string;
  houseName: string;
  houseAddress: string;
  landlordName: string;
  landlordPhone: string;
  rentPrice: string;
  depositAmount: string;
  serviceFee: string;
  leaseStartDate: string;
  leaseEndDate: string;
  leaseMonths: string;
  paymentMethod: string;
  landlordConfirmed: boolean;
  contractStatus: ContractStatus;
  specialClauses: string;
}

const emptyForm = (): DealFormState => ({
  customerId: '',
  customerName: '',
  customerPhone: '',
  houseId: '',
  houseName: '',
  houseAddress: '',
  landlordName: '房东王姐',
  landlordPhone: '138****8888',
  rentPrice: '',
  depositAmount: '',
  serviceFee: '',
  leaseStartDate: todayStr(),
  leaseEndDate: addMonthsStr(12),
  leaseMonths: '12',
  paymentMethod: '押一付三',
  landlordConfirmed: false,
  contractStatus: 'draft',
  specialClauses: ''
});

const DealsPage: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | ContractStatus>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<DealFormState>(emptyForm());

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
    setForm(emptyForm());
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const updateForm = <K extends keyof DealFormState>(key: K, value: DealFormState[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const pickCustomer = (idx: number) => {
    const c = mockCustomers[idx % mockCustomers.length];
    updateForm('customerId', c.id);
    updateForm('customerName', c.name);
    updateForm('customerPhone', c.phone);
  };

  const pickHouse = (idx: number) => {
    const h = mockHouses[idx % mockHouses.length];
    updateForm('houseId', h.id);
    updateForm('houseName', h.title);
    updateForm('houseAddress', `${h.campus} · ${h.address}`);
    updateForm('rentPrice', String(h.price));
    updateForm('depositAmount', String(h.price));
    updateForm('serviceFee', String(Math.round(h.price * 0.5)));
  };

  const isFormValid = (): boolean => {
    return (
      form.customerName.trim().length > 0 &&
      form.houseName.trim().length > 0 &&
      Number(form.rentPrice) > 0 &&
      Number(form.serviceFee) >= 0 &&
      form.leaseStartDate.trim().length > 0 &&
      form.leaseEndDate.trim().length > 0
    );
  };

  const handleSubmit = () => {
    if (!isFormValid()) {
      Taro.showToast({ title: '请填写完整必填项', icon: 'none' });
      return;
    }
    const agent = mockAgents[0];
    const rent = Number(form.rentPrice) || 0;
    const months = Number(form.leaseMonths) || 12;
    const fee = Number(form.serviceFee) || 0;
    const deposit = Number(form.depositAmount) || 0;
    const now = new Date();
    const newDeal: Deal = {
      id: `deal_${Date.now()}`,
      contractNo: `HT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 9000) + 1000)}`,
      customerId: form.customerId || `new_${Date.now()}`,
      customerName: form.customerName,
      customerPhone: form.customerPhone || '138****0000',
      houseId: form.houseId || `h_${Date.now()}`,
      houseName: form.houseName,
      houseAddress: form.houseAddress || '校区周边',
      landlordName: form.landlordName,
      landlordPhone: form.landlordPhone,
      rentPrice: rent,
      depositAmount: deposit,
      serviceFee: fee,
      leaseStartDate: form.leaseStartDate,
      leaseEndDate: form.leaseEndDate,
      leaseMonths: months,
      paymentMethod: form.paymentMethod,
      landlordConfirmed: form.landlordConfirmed,
      landlordConfirmedAt: form.landlordConfirmed ? now.toISOString().split('.')[0].replace('T', ' ') : undefined,
      contractStatus: form.contractStatus,
      specialClauses: form.specialClauses,
      agentId: agent.id,
      agentName: agent.name,
      dealAmount: rent * months + fee,
      createdAt: now.toISOString().split('.')[0].replace('T', ' '),
      completedAt: form.contractStatus === 'completed' ? now.toISOString().split('.')[0].replace('T', ' ') : undefined
    };
    setDeals(prev => [newDeal, ...prev]);
    setShowModal(false);
    Taro.showToast({ title: '登记成功', icon: 'success' });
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

      {showModal && (
        <View className={styles.mask} onClick={closeModal}>
          <View className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>📝 登记成交</Text>
              <Button className={styles.modalClose} onClick={closeModal}>
                <Text className={styles.modalCloseText}>×</Text>
              </Button>
            </View>

            <ScrollView scrollY className={styles.modalContent}>
              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>👤 客户信息 <Text style={{ color: 'red' }}>*</Text></Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>快捷选择客户</Text>
                  <View className={styles.selectOptions}>
                    {mockCustomers.slice(0, 4).map((c, i) => (
                      <Button
                        key={c.id}
                        className={classnames(
                          styles.selectOption,
                          form.customerId === c.id && styles.selectOptionActive
                        )}
                        onClick={() => pickCustomer(i)}
                      >
                        <Text className={styles.selectOptionText}>{c.name}</Text>
                      </Button>
                    ))}
                  </View>
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>客户姓名</Text>
                  <Input
                    className={styles.formInput}
                    placeholder='请输入客户姓名'
                    value={form.customerName}
                    onInput={(e) => updateForm('customerName', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>联系电话</Text>
                  <Input
                    className={styles.formInput}
                    placeholder='请输入联系电话'
                    value={form.customerPhone}
                    onInput={(e) => updateForm('customerPhone', e.detail.value)}
                  />
                </View>
              </View>

              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>🏠 房源信息 <Text style={{ color: 'red' }}>*</Text></Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>快捷选择房源</Text>
                  <View className={styles.selectOptions}>
                    {mockHouses.slice(0, 3).map((h, i) => (
                      <Button
                        key={h.id}
                        className={classnames(
                          styles.selectOption,
                          form.houseId === h.id && styles.selectOptionActive
                        )}
                        onClick={() => pickHouse(i)}
                      >
                        <Text className={styles.selectOptionText}>{h.houseType}</Text>
                      </Button>
                    ))}
                  </View>
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>房源名称</Text>
                  <Input
                    className={styles.formInput}
                    placeholder='请输入房源名称或标题'
                    value={form.houseName}
                    onInput={(e) => updateForm('houseName', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>房源地址</Text>
                  <Input
                    className={styles.formInput}
                    placeholder='请输入房源地址'
                    value={form.houseAddress}
                    onInput={(e) => updateForm('houseAddress', e.detail.value)}
                  />
                </View>
              </View>

              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>💰 费用明细 <Text style={{ color: 'red' }}>*</Text></Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>月租金（元）</Text>
                  <Input
                    className={styles.formInput}
                    type='digit'
                    placeholder='请输入月租金'
                    value={form.rentPrice}
                    onInput={(e) => updateForm('rentPrice', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>押金金额（元）</Text>
                  <Input
                    className={styles.formInput}
                    type='digit'
                    placeholder='通常为一个月租金'
                    value={form.depositAmount}
                    onInput={(e) => updateForm('depositAmount', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>服务费（元）<Text style={{ color: 'red' }}>*</Text></Text>
                  <Input
                    className={styles.formInput}
                    type='digit'
                    placeholder='请输入服务费用'
                    value={form.serviceFee}
                    onInput={(e) => updateForm('serviceFee', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>付款方式</Text>
                  <View className={styles.selectOptions}>
                    {['押一付一', '押一付三', '押一付六', '年付'].map(pm => (
                      <Button
                        key={pm}
                        className={classnames(
                          styles.selectOption,
                          form.paymentMethod === pm && styles.selectOptionActive
                        )}
                        onClick={() => updateForm('paymentMethod', pm)}
                      >
                        <Text className={styles.selectOptionText}>{pm}</Text>
                      </Button>
                    ))}
                  </View>
                </View>
              </View>

              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>📅 租期设置 <Text style={{ color: 'red' }}>*</Text></Text>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>起租日期</Text>
                  <Input
                    className={styles.formInput}
                    placeholder='YYYY-MM-DD'
                    value={form.leaseStartDate}
                    onInput={(e) => updateForm('leaseStartDate', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>结束日期</Text>
                  <Input
                    className={styles.formInput}
                    placeholder='YYYY-MM-DD'
                    value={form.leaseEndDate}
                    onInput={(e) => updateForm('leaseEndDate', e.detail.value)}
                  />
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>租期（月）</Text>
                  <View className={styles.selectOptions}>
                    {['3', '6', '12', '24'].map(m => (
                      <Button
                        key={m}
                        className={classnames(
                          styles.selectOption,
                          form.leaseMonths === m && styles.selectOptionActive
                        )}
                        onClick={() => {
                          updateForm('leaseMonths', m);
                          const months = Number(m);
                          const start = new Date(form.leaseStartDate || todayStr());
                          start.setMonth(start.getMonth() + months);
                          updateForm('leaseEndDate', start.toISOString().split('T')[0]);
                        }}
                      >
                        <Text className={styles.selectOptionText}>{m}个月</Text>
                      </Button>
                    ))}
                  </View>
                </View>
              </View>

              <View className={styles.formSection}>
                <Text className={styles.formSectionTitle}>✅ 合同进度</Text>
                <View className={styles.formRowInline}>
                  <Text className={styles.formLabel}>房东已确认</Text>
                  <View
                    className={classnames(
                      styles.switchRow,
                      form.landlordConfirmed && styles.switchOn
                    )}
                    onClick={() => updateForm('landlordConfirmed', !form.landlordConfirmed)}
                  >
                    <View className={styles.switchThumb}></View>
                  </View>
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>合同状态</Text>
                  <View className={styles.selectOptions}>
                    {statusOptions.map(opt => (
                      <Button
                        key={opt.value}
                        className={classnames(
                          styles.selectOption,
                          form.contractStatus === opt.value && styles.selectOptionActive
                        )}
                        onClick={() => updateForm('contractStatus', opt.value)}
                      >
                        <Text className={styles.selectOptionText}>{opt.label}</Text>
                      </Button>
                    ))}
                  </View>
                </View>
                <View className={styles.formRow}>
                  <Text className={styles.formLabel}>特殊条款/备注</Text>
                  <Textarea
                    className={styles.formTextarea}
                    placeholder='例如：租客承诺不养宠物、提前退房扣1个月押金等...'
                    value={form.specialClauses}
                    onInput={(e) => updateForm('specialClauses', e.detail.value)}
                  />
                </View>
              </View>
            </ScrollView>

            <View className={styles.modalFooter}>
              <Button className={styles.cancelBtn} onClick={closeModal}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </Button>
              <Button
                className={classnames(
                  styles.confirmBtn,
                  !isFormValid() && styles.confirmBtnDisabled
                )}
                onClick={handleSubmit}
              >
                <Text className={styles.confirmBtnText}>保存成交</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default DealsPage;
