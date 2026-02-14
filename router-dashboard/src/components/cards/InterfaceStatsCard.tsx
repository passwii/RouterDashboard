import type { InterfaceStats } from '../../types/routeros';
import { formatBytes } from '../../utils/formatters';

interface InterfaceStatsCardProps {
  stats: InterfaceStats[];
  isLoading: boolean;
}

export function InterfaceStatsCard({ stats, isLoading }: InterfaceStatsCardProps) {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Interface Statistics
      </h2>
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {stats.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">No interface data available</p>
        ) : (
          stats.map((stat) => (
            <div
              key={stat.name}
              className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900 dark:text-white">{stat.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center text-green-600 dark:text-green-400">
                  <span className="mr-1">↓</span>
                  <span>{formatBytes(stat['rx-byte'])}</span>
                </div>
                <div className="flex items-center text-blue-600 dark:text-blue-400">
                  <span className="mr-1">↑</span>
                  <span>{formatBytes(stat['tx-byte'])}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
