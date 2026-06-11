import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const HouseDetailPage: React.FC = () => {
  return (
    <View className={styles.page}>
      <View className={styles.container}>
        <Text className={styles.icon}>🏠</Text>
        <Text className={styles.title}>房源详情</Text>
        <Text className={styles.desc}>此为详情占位页，后续可扩展展示：
{'\n'}• 房源图片轮播
{'\n'}• 户型图与3D看房
{'\n'}• 详细配套信息
{'\n'}• 房东联系方式
{'\n'}• 带看历史记录</Text>
        <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backBtnText}>返回列表</Text>
        </Button>
      </View>
    </View>
  );
};

export default HouseDetailPage;
