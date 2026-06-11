export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${meters}米`;
  }
  return `${(meters / 1000).toFixed(1)}公里`;
};

export const formatPrice = (price: number): string => {
  return `${price}元/月`;
};

export const formatCurrency = (amount: number): string => {
  return `¥${amount.toLocaleString('zh-CN')}`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}月${day}日`;
};

export const formatFullDate = (dateStr: string): string => {
  return dateStr;
};

export const getWeekday = (dateStr: string): string => {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const date = new Date(dateStr);
  return weekdays[date.getDay()];
};

export const getDateWithWeekday = (dateStr: string): string => {
  return `${formatDate(dateStr)} ${getWeekday(dateStr)}`;
};

export const formatDateTime = (dateTimeStr: string): string => {
  if (!dateTimeStr) return '';
  return dateTimeStr.replace('T', ' ').substring(0, 16);
};

export const isToday = (dateStr: string): boolean => {
  const today = new Date().toISOString().split('T')[0];
  return dateStr <= today;
};

export const isTomorrow = (dateStr: string): boolean => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return dateStr === tomorrow.toISOString().split('T')[0];
};

export const isPast = (dateStr: string): boolean => {
  const today = new Date().toISOString().split('T')[0];
  return dateStr < today;
};

export const isThisWeek = (dateStr: string): boolean => {
  const target = new Date(dateStr);
  const now = new Date();
  const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - dayOfWeek + 1);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const effectiveStart = target < today ? today : weekStart;
  return target >= effectiveStart && target <= weekEnd;
};

export const isThisMonth = (dateStr: string): boolean => {
  const target = new Date(dateStr);
  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  const effectiveStart = target < today ? today : monthStart;
  return target >= effectiveStart && target <= monthEnd;
};

export const isInMonth = (dateStr: string, yearMonth: string): boolean => {
  const target = new Date(dateStr);
  const [year, month] = yearMonth.split('-').map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);
  const effectiveStart = target < today ? today : monthStart;
  return target >= effectiveStart && target <= monthEnd;
};

export const getNextMonths = (count: number): { value: string; label: string }[] => {
  const result: { value: string; label: string }[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    result.push({
      value: `${y}-${String(m).padStart(2, '0')}`,
      label: `${m}月${i === 0 ? '(本月)' : i === 1 ? '(下月)' : ''}`
    });
  }
  return result;
};

export const isWithinDays = (dateStr: string, days: number): boolean => {
  const target = new Date(dateStr);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
};

export const getRelativeDateLabel = (dateStr: string): string => {
  if (isToday(dateStr)) return '今天';
  if (isTomorrow(dateStr)) return '明天';
  return formatDate(dateStr);
};

export const formatPhone = (phone: string): string => {
  if (phone.length === 11) {
    return `${phone.substring(0, 3)}****${phone.substring(7)}`;
  }
  return phone;
};

export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
