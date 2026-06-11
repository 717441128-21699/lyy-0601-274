import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const DealDetailPage: React.FC = () => {
  return (
    <View className={styles.page}>
      <View className={styles.container}>
        <Text className={styles.icon}>📝</Text>
        <Text className={styles.title}>成交详情</Text>
        <Text className={styles.desc}>此为详情占位页，后续可扩展展示：
{'\n'}• 合同完整信息
{'\n'}• 费用明细清单
{'\n'}• 电子合同签署
{'\n'}• 付款进度跟踪
{'\n'}• 导出成交凭证</Text>
        <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backBtnText}>返回列表</Text>
        </Button>
      </View>
    </View>
  );
};

export default DealDetailPage;
