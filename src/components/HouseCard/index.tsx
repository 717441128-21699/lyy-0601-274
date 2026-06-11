import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { House, TagType } from '@/types';
import Tag from '@/components/Tag';
import { formatDistance, formatPrice } from '@/utils';

interface HouseCardProps {
  house: House;
  onClick?: (house: House) => void;
  className?: string;
}

const tagLabelMap: Record<TagType, string> = {
  hot: '热门',
  new: '新上',
  recommend: '推荐',
  near: '近校区'
};

const tagTypeMap: Record<TagType, 'hot' | 'new' | 'info' | 'near'> = {
  hot: 'hot',
  new: 'new',
  recommend: 'info',
  near: 'near'
};

const keyStatusConfig = {
  available: { text: '钥匙在店', type: 'success' as const, icon: '🔑' },
  unavailable: { text: '暂无钥匙', type: 'default' as const, icon: '🔒' },
  deposit: { text: '押证取匙', type: 'warning' as const, icon: '📋' }
};

const HouseCard: React.FC<HouseCardProps> = ({ house, onClick, className }) => {
  const handleClick = () => {
    if (onClick) {
      onClick(house);
    } else {
      Taro.navigateTo({ url: `/pages/houseDetail/index?id=${house.id}` });
    }
  };

  return (
    <View className={classnames(styles.card, className)} onClick={handleClick}>
      <View className={styles.imageWrapper}>
        <Image
          className={styles.image}
          src={house.cover}
          mode='aspectFill'
        />
        {house.tags && house.tags.length > 0 && (
          <View className={styles.tagRow}>
            {house.tags.slice(0, 2).map((tag, idx) => (
              <Tag
                key={idx}
                text={tagLabelMap[tag]}
                type={tagTypeMap[tag]}
                size='sm'
              />
            ))}
          </View>
        )}
        <View className={classnames(
          styles.keyBadge,
          house.keyStatus === 'available' && styles.keyAvailable,
          house.keyStatus === 'deposit' && styles.keyDeposit
        )}>
          <Text className={styles.keyIcon}>{keyStatusConfig[house.keyStatus].icon}</Text>
          <Text className={styles.keyText}>{keyStatusConfig[house.keyStatus].text}</Text>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>{house.title}</Text>
        </View>

        <View className={styles.metaRow}>
          <Text className={styles.metaText}>
            {house.houseType} · {house.area}㎡ · {house.orientation}
          </Text>
        </View>

        <View className={styles.infoRow}>
          <View className={styles.campusInfo}>
            <Text className={styles.campusTag}>{house.campus}</Text>
            <Text className={styles.distanceText}>{formatDistance(house.distance)}</Text>
          </View>
          <Text className={styles.floorText}>{house.floor}</Text>
        </View>

        <View className={styles.facilitiesRow}>
          {house.facilities.slice(0, 4).map((facility, idx) => (
            <Text key={idx} className={styles.facilityTag}>{facility}</Text>
          ))}
          {house.facilities.length > 4 && (
            <Text className={styles.facilityMore}>+{house.facilities.length - 4}</Text>
          )}
        </View>

        <View className={styles.bottomRow}>
          <View className={styles.priceWrapper}>
            <Text className={styles.priceSymbol}>¥</Text>
            <Text className={styles.priceValue}>{house.price}</Text>
            <Text className={styles.priceUnit}>/月</Text>
            {house.originalPrice && (
              <Text className={styles.originalPrice}>{formatPrice(house.originalPrice)}</Text>
            )}
          </View>
          <View className={styles.checkInWrapper}>
            <Tag text={`${house.checkInDate.slice(5)}可入住`} type='primary' size='sm' />
          </View>
        </View>
      </View>
    </View>
  );
};

export default HouseCard;
