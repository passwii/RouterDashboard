import type { DhcpLease } from '../../types/routeros';

interface DeviceListCardProps {
  leases: DhcpLease[];
  isLoading: boolean;
}

export function DeviceListCard({ leases, isLoading }: DeviceListCardProps) {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const activeLeases = leases.filter(l => l.status === 'bound');

  const getDeviceIcon = (hostname: string | undefined): string => {
    if (!hostname) return '📱';
    const h = hostname.toLowerCase();
    if (h.includes('iphone') || h.includes('ipad') || h.includes('apple')) return '🍎';
    if (h.includes('android') || h.includes('samsung') || h.includes('xiaomi')) return '🤖';
    if (h.includes('mac') || h.includes('macbook') || h.includes('imac')) return '💻';
    if (h.includes('windows') || h.includes('pc') || h.includes('desktop')) return '🖥️';
    if (h.includes('tv') || h.includes('smarttv') || h.includes('roku')) return '📺';
    if (h.includes('printer')) return '🖨️';
    if (h.includes('camera') || h.includes('ipcam')) return '📷';
    if (h.includes('router') || h.includes('ap')) return '📡';
    return '📱';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Connected Devices
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {activeLeases.length} active
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <th className="pb-3">Device</th>
              <th className="pb-3">IP Address</th>
              <th className="pb-3">MAC Address</th>
              <th className="pb-3">Last Seen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {activeLeases.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-4 text-center text-gray-500 dark:text-gray-400">
                  No devices connected
                </td>
              </tr>
            ) : (
              activeLeases.slice(0, 10).map((lease) => (
                <tr key={lease['.id']} className="group">
                  <td className="py-3">
                    <div className="flex items-center">
                      <span className="text-lg mr-2">{getDeviceIcon(lease['host-name'])}</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {lease['host-name'] || 'Unknown Device'}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 text-sm text-gray-600 dark:text-gray-300 font-mono">
                    {lease.address}
                  </td>
                  <td className="py-3 text-sm text-gray-500 dark:text-gray-400 font-mono">
                    {lease['mac-address']}
                  </td>
                  <td className="py-3 text-sm text-gray-500 dark:text-gray-400">
                    {lease['last-seen']}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {activeLeases.length > 10 && (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
          ... and {activeLeases.length - 10} more devices
        </p>
      )}
    </div>
  );
}
