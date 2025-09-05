import { format, formatDistanceToNow, subDays, startOfDay, endOfDay } from 'date-fns';

export const formatDate = (date: string | Date) => {
  return format(new Date(date), 'MMM dd, yyyy HH:mm');
};

export const formatRelativeTime = (date: string | Date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getLast30Days = () => {
  const today = new Date();
  
  const days = [];
  for (let i = 0; i < 30; i++) {
    const day = subDays(today, 29 - i);
    days.push({
      date: format(day, 'yyyy-MM-dd'),
      day: format(day, 'dd'),
      month: format(day, 'MMM'),
      fullDate: day,
    });
  }
  
  return days;
};

export const getDateRange = (days: number = 30) => {
  const to = endOfDay(new Date());
  const from = startOfDay(subDays(to, days - 1));
  
  return {
    from: from.toISOString(),
    to: to.toISOString(),
  };
};
