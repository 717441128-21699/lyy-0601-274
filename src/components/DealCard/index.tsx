import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { Deal } from '@/types';
import Tag from '@/components/Tag';
import { statusLabels } from '@/data/deals';
import { formatCurrency, formatDate } from '@/utils';

interface DealCardProps {
  deal: Deal;
  onClick?: (deal: Deal) => void;
  className?: string;
}

const DealCard: React.FC<DealCardProps> = ({ deal, onClick, className }) => {
  const statusInfo = statusLabels[deal.contractStatus];

  const handleClick = () => {
    if (onClick) {
      onClick(deal);
    } else {
      Taro.navigateTo({ url: `/pages/dealDetail/index?id=${deal.id}` });
    }
  };

  return (
    <View className={classnames(styles.card, className)} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.contractInfo}>
          <Text className={styles.contractNo}>{deal.contractNo}</Text>
          <Tag text={statusInfo.label} type={
            deal.contractStatus === 'completed' ? 'success' :
            deal.contractStatus === 'draft' ? 'default' :
            deal.contractStatus === 'landlord_confirmed' ? 'warning' :
            deal.contractStatus === 'signed' ? 'info' : 'primary'
          } size='sm' />
        </View>
        <View className={styles.dealAmount}>
          <Text className={styles.amountLabel}>成交金额</Text>
          <Text className={styles.amountValue}>{formatCurrency(deal.dealAmount)}</Text>
        </View>
      </View>

      <View className={styles.partiesSection}>
        <View className={styles.partyItem}>
          <View className={styles.partyHeader}>
            <Text className={styles.partyIcon}>👤</Text>
            <Text className={styles.partyLabel}>客户</Text>
          </View>
          <Text className={styles.partyName}>{deal.customerName}</Text>
          <Text className={styles.partyPhone}>{deal.customerPhone.slice(0, 3)}****{deal.customerPhone.slice(7)}</Text>
        </View>
        <View className={styles.partyDivider} />
        <View className={styles.partyItem}>
          <View className={styles.partyHeader}>
            <Text className={styles.partyIcon}>🏠</Text>
            <Text className={styles.partyLabel}>房东</Text>
          </View>
          <Text className={styles.partyName}>{deal.landlordName}</Text>
          <View className={classnames(styles.confirmBadge, deal.landlordConfirmed && styles.confirmed)}>
            <Text className={styles.confirmText}>
              {deal.landlordConfirmed ? '✓ 已确认' : '待确认'}
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.houseSection}>
        <View className={styles.houseHeader}>
          <Text className={styles.houseIcon}>📍</Text>
          <Text className={styles.houseLabel}>房源信息</Text>
        </View>
        <Text className={styles.houseName}>{deal.houseName}</Text>
        <Text className={styles.houseAddress}>{deal.houseAddress}</Text>
      </View>

      <View className={styles.leaseSection}>
        <View className={styles.leaseItem}>
          <Text className={styles.leaseLabel}>租金</Text>
          <Text className={styles.leaseValue}>{formatCurrency(deal.rentPrice)}<Text className={styles.leaseUnit}>/月</Text></Text>
        </View>
        <View className={styles.leaseItem}>
          <Text className={styles.leaseLabel}>押金</Text>
          <Text className={styles.leaseValue}>{formatCurrency(deal.depositAmount)}</Text>
        </View>
        <View className={styles.leaseItem}>
          <Text className={styles.leaseLabel}>服务费</Text>
          <Text className={classnames(styles.leaseValue, styles.serviceFee)}>{formatCurrency(deal.serviceFee)}</Text>
        </View>
        <View className={styles.leaseItem}>
          <Text className={styles.leaseLabel}>租期</Text>
          <Text className={styles.leaseValue}>{deal.leaseMonths}个月</Text>
        </View>
      </View>

      <View className={styles.footer}>
        <View className={styles.dateRange}>
          <Text className={styles.dateLabel}>租期：</Text>
          <Text className={styles.dateValue}>
            {formatDate(deal.leaseStartDate)} 至 {formatDate(deal.leaseEndDate)}
          </Text>
        </View>
        <View className={styles.paymentMethod}>
          <Tag text={deal.paymentMethod} type='info' size='sm' />
        </View>
      </View>

      <View className={styles.agentRow}>
        <Text className={styles.agentLabel}>经纪人：{deal.agentName}</Text>
        <Text className={styles.createdAt}>成交时间：{formatDate(deal.createdAt)}</Text>
      </View>
    </View>
  );
};

export default DealCard;
