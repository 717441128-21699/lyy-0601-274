import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { Customer } from '@/types';
import Tag from '@/components/Tag';
import { statusLabels } from '@/data/customers';
import { formatDate, isWithinDays, getRelativeDateLabel } from '@/utils';

interface CustomerCardProps {
  customer: Customer;
  onClick?: (customer: Customer) => void;
  className?: string;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onClick, className }) => {
  const statusInfo = statusLabels[customer.status];
  const isUrgent = customer.status === 'pending' && isWithinDays(customer.nextContactAt, 2);

  const handleClick = () => {
    if (onClick) {
      onClick(customer);
    } else {
      Taro.navigateTo({ url: `/pages/customerDetail/index?id=${customer.id}` });
    }
  };

  return (
    <View className={classnames(styles.card, className)} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <Image
            className={styles.avatar}
            src={customer.avatar}
            mode='aspectFill'
          />
          <View className={styles.userInfoText}>
            <View className={styles.nameRow}>
              <Text className={styles.name}>{customer.name}</Text>
              <Tag text={statusInfo.label} type={
                customer.status === 'dealed' ? 'success' :
                customer.status === 'lost' ? 'default' :
                customer.status === 'pending' ? 'warning' :
                customer.status === 'negotiating' ? 'primary' : 'info'
              } size='sm' />
            </View>
            <Text className={styles.userMeta}>
              {customer.school} · {customer.grade} · {customer.gender === 'male' ? '男' : '女'}
            </Text>
          </View>
        </View>
        <View className={styles.budgetWrapper}>
          <Text className={styles.budgetLabel}>预算</Text>
          <Text className={styles.budgetValue}>¥{customer.budgetMin}-{customer.budgetMax}</Text>
        </View>
      </View>

      <View className={styles.infoSection}>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>意向校区</Text>
          <View className={styles.infoTags}>
            {customer.preferredCampus.slice(0, 2).map((campus, idx) => (
              <Tag key={idx} text={campus} type='primary' size='sm' />
            ))}
          </View>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>合租人数</Text>
          <Text className={styles.infoValue}>{customer.roommates}人合租</Text>
        </View>
      </View>

      {customer.tabooConditions.length > 0 && (
        <View className={styles.tabooSection}>
          <Text className={styles.tabooLabel}>⚠️ 禁忌条件</Text>
          <View className={styles.tabooTags}>
            {customer.tabooConditions.slice(0, 3).map((item, idx) => (
              <Text key={idx} className={styles.tabooTag}>{item}</Text>
            ))}
          </View>
        </View>
      )}

      <View className={styles.footer}>
        <View className={styles.followupInfo}>
          <Text className={styles.followupCount}>跟进{customer.followUps.length}次</Text>
          <View className={classnames(styles.nextContact, isUrgent && styles.urgent)}>
            <Text className={styles.nextContactLabel}>下次联系：</Text>
            <Text className={styles.nextContactValue}>
              {getRelativeDateLabel(customer.nextContactAt)}
            </Text>
            {isUrgent && <Text className={styles.urgentBadge}>待跟进</Text>}
          </View>
        </View>
        <Text className={styles.sourceText}>{customer.source}</Text>
      </View>
    </View>
  );
};

export default CustomerCard;
