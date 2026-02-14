import type { SystemResource } from '../../types/routeros';
import { formatBytes, formatUptime } from '../../utils/formatters';

interface SystemOverviewCardProps {
  data: SystemResource | undefined;
  isLoading: boolean;
}

export function SystemOverviewCard({ data, isLoading }: SystemOverviewCardProps) {
  if (isLoading || !data) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const cpuPercent = parseInt(data['cpu-load'], 10) || 0;
  const totalMem = parseInt(data['total-memory'], 10) || 1;
  const freeMem = parseInt(data['free-memory'], 10) || 0;
  const usedMemPercent = Math.round(((totalMem - freeMem) / totalMem) * 100);

  const stats = [
    {
      label: 'CPU Load',
      value: `${cpuPercent}%`,
      subtext: `${data['cpu-count']} cores @ ${data['cpu-frequency']}MHz`,
      color: cpuPercent > 80 ? 'text-red-500' : cpuPercent > 50 ? 'text-yellow-500' : 'text-green-500',
      icon: '⚡',
    },
    {
      label: 'Memory',
      value: `${usedMemPercent}%`,
      subtext: `${formatBytes(freeMem)} free`,
      color: usedMemPercent > 80 ? 'text-red-500' : usedMemPercent > 60 ? 'text-yellow-500' : 'text-green-500',
      icon: '💾',
    },
    {
      label: 'Uptime',
      value: formatUptime(data.uptime).split(' ')[0] + (data.uptime.includes('d') ? 'd' : ''),
      subtext: formatUptime(data.uptime),
      color: 'text-blue-500',
      icon: '⏱️',
    },
    {
      label: 'Board',
      value: data['board-name'].split(' ')[0],
      subtext: data.version,
      color: 'text-purple-500',
      icon: '🔧',
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">System Overview</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 dark:text-gray-400 text-sm">{stat.label}</span>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{stat.subtext}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
