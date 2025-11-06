// Status color helper with dark/light mode support
export type StatusType = 'responding' | 'resolved';
export type ModeType = 'dark' | 'light';

interface StatusColors {
  background: string;
  border: string;
  dot: string;
  statusText: string;
}

export const statusColors = (
  status: StatusType,
  mode: ModeType
): StatusColors => {
  const isResponding = status === 'responding';
  const isDark = mode === 'dark';

  if (isResponding) {
    return {
      background: isDark ? 'bg-blue-900/30' : 'bg-blue-100/50',
      border: isDark ? 'border-blue-700' : 'border-blue-400',
      dot: isDark ? 'bg-blue-700' : 'bg-blue-500',
      statusText: isDark ? 'text-blue-700' : 'text-blue-600',
    };
  }

  // resolved status - green colors
  return {
    background: isDark ? 'bg-green-900/30' : 'bg-green-100/50',
    border: isDark ? 'border-green-700' : 'border-green-400',
    dot: isDark ? 'bg-green-700' : 'bg-green-500',
    statusText: isDark ? 'text-green-700' : 'text-green-600',
  };
};