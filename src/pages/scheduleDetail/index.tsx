import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const ScheduleDetailPage: React.FC = () => {
  return (
    <View className={styles.page}>
      <View className={styles.container}>
        <Text className={styles.icon}>📅</Text>
        <Text className={styles.title}>带看详情</Text>
        <Text className={styles.desc}>此为详情占位页，后续可扩展展示：
{'\n'}• 带看完整路线
{'\n'}• 客户到访签到
{'\n'}• 现场照片与备注
{'\n'}• 房源查看进度
{'\n'}• 一键成交登记</Text>
        <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backBtnText}>返回行程</Text>
        </Button>
      </View>
    </View>
  );
};

export default ScheduleDetailPage;
