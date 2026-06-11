import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

export interface TagProps {
  text: string;
  type?: 'hot' | 'new' | 'recommend' | 'near' | 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';
  size?: 'sm' | 'md';
  className?: string;
}

const typeMap = {
  hot: styles.tagHot,
  new: styles.tagNew,
  recommend: styles.tagRecommend,
  near: styles.tagNear,
  default: styles.tagDefault,
  success: styles.tagSuccess,
  warning: styles.tagWarning,
  error: styles.tagError,
  info: styles.tagInfo,
  primary: styles.tagPrimary
};

const Tag: React.FC<TagProps> = ({ text, type = 'default', size = 'sm', className }) => {
  return (
    <View className={classnames(
      styles.tag,
      typeMap[type] || typeMap.default,
      size === 'md' ? styles.tagMd : styles.tagSm,
      className
    )}>
      <Text className={styles.tagText}>{text}</Text>
    </View>
  );
};

export default Tag;
