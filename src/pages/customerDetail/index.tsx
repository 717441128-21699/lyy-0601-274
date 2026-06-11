import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const CustomerDetailPage: React.FC = () => {
  return (
    <View className={styles.page}>
      <View className={styles.container}>
        <Text className={styles.icon}>👤</Text>
        <Text className={styles.title}>客户详情</Text>
        <Text className={styles.desc}>此为详情占位页，后续可扩展展示：
{'\n'}• 客户完整画像
{'\n'}• 跟进记录时间轴
{'\n'}• 历史带看列表
{'\n'}• 推荐房源记录
{'\n'}• 拨打电话/发送消息</Text>
        <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backBtnText}>返回列表</Text>
        </Button>
      </View>
    </View>
  );
};

export default CustomerDetailPage;
