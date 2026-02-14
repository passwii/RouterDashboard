import type { FirewallConnection } from '../../types/routeros';

interface ConnectionStatsCardProps {
  connections: FirewallConnection[];
  isLoading: boolean;
}

export function ConnectionStatsCard({ connections, isLoading }: ConnectionStatsCardProps) {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const protocolStats = connections.reduce((acc, conn) => {
    const proto = conn.protocol.toLowerCase();
    acc[proto] = (acc[proto] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stateStats = connections.reduce((acc, conn) => {
    const state = conn['connection-state'];
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topDestinations = connections
    .reduce((acc, conn) => {
      const dst = conn['dst-address'].split(':')[0];
      acc[dst] = (acc[dst] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const sortedDestinations = Object.entries(topDestinations)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Connection Stats
      </h2>

      <div className="mb-6">
        <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
          {connections.length.toLocaleString()}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Active Connections</div>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">By Protocol</h3>
          <div className="space-y-1">
            {Object.entries(protocolStats)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 4)
              .map(([proto, count]) => (
                <div key={proto} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400 uppercase">{proto}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{count}</span>
                </div>
              ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">By State</h3>
          <div className="space-y-1">
            {Object.entries(stateStats)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 3)
              .map(([state, count]) => (
                <div key={state} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{state}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{count}</span>
                </div>
              ))}
          </div>
        </div>

        {sortedDestinations.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Top Destinations</h3>
            <div className="space-y-1">
              {sortedDestinations.map(([dst, count]) => (
                <div key={dst} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400 font-mono truncate max-w-[120px]">{dst}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
