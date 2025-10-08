export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const formatMonthYear = (date: Date): string => {
  return date.toISOString().substring(0, 7); // YYYY-MM
};

export const parseDate = (dateString: string): Date => {
  return new Date(dateString);
};

export const getMonthName = (date: Date): string => {
  return date.toLocaleDateString('zh-CN', { month: 'long' });
};

export const getYearMonthName = (yearMonth: string): string => {
  const [year, month] = yearMonth.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return `${year}年${getMonthName(date)}`;
};

export const isValidDate = (date: Date): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const getAlbumDateRange = (yearMonth: string): { start: Date; end: Date } => {
  const [year, month] = yearMonth.split('-').map(Number);
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};