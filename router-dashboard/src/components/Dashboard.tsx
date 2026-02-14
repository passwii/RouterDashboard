import { useSystemResource, useInterfaces, useInterfaceStats, useDhcpLeases, useConnections, useTrafficMonitor } from '../api/hooks';
import { SystemOverviewCard } from './cards/SystemOverviewCard';
import { InterfaceStatsCard } from './cards/InterfaceStatsCard';
import { DeviceListCard } from './cards/DeviceListCard';
import { ConnectionStatsCard } from './cards/ConnectionStatsCard';
import { TrafficChart } from './charts/TrafficChart';
import { formatBytes } from '../utils/formatters';

export function Dashboard() {
  const { data: systemResource, isLoading: loadingResource, error: resourceError } = useSystemResource();
  const { data: interfaces, isLoading: loadingInterfaces } = useInterfaces();
  const { data: interfaceStats, isLoading: loadingStats } = useInterfaceStats();
  const { data: dhcpLeases, isLoading: loadingLeases } = useDhcpLeases();
  const { data: connections, isLoading: loadingConnections } = useConnections();

  const runningInterfaces = interfaces?.filter(i => i.running === 'true').map(i => i.name) || [];
  const { data: trafficData, isLoading: loadingTraffic } = useTrafficMonitor(runningInterfaces.slice(0, 3));

  const isLoading = loadingResource || loadingInterfaces || loadingStats || loadingLeases || loadingConnections || loadingTraffic;
  const hasError = resourceError;

  const totalRx = interfaceStats?.reduce((sum, stat) => sum + parseInt(stat['rx-byte'] || '0', 10), 0) || 0;
  const totalTx = interfaceStats?.reduce((sum, stat) => sum + parseInt(stat['tx-byte'] || '0', 10), 0) || 0;

  if (hasError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="text-red-500 text-5xl mb-4 text-center">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
            Connection Error
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
            {resourceError instanceof Error ? resourceError.message : 'Failed to connect to RouterOS'}
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 p-3 rounded">
            <p className="font-semibold mb-1">Troubleshooting:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Verify router IP address</li>
              <li>Check if www service is enabled</li>
              <li>Confirm username and password</li>
              <li>Ensure firewall allows connections</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">R</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">RouterOS Dashboard</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {systemResource ? `${systemResource['board-name']} - ${systemResource.version}` : 'Connecting...'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {isLoading && (
                <div className="flex items-center text-gray-500 dark:text-gray-400">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  <span className="text-sm">Updating...</span>
                </div>
              )}
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Total Traffic: ↓{formatBytes(totalRx)} ↑{formatBytes(totalTx)}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-3">
            <SystemOverviewCard data={systemResource} isLoading={loadingResource} />
          </div>

          <div className="lg:col-span-2">
            <TrafficChart data={trafficData || []} isLoading={loadingTraffic} />
          </div>

          <div className="lg:col-span-1">
            <InterfaceStatsCard stats={interfaceStats || []} isLoading={loadingStats} />
          </div>

          <div className="lg:col-span-2">
            <DeviceListCard leases={dhcpLeases || []} isLoading={loadingLeases} />
          </div>

          <div className="lg:col-span-1">
            <ConnectionStatsCard connections={connections || []} isLoading={loadingConnections} />
          </div>
        </div>
      </main>
    </div>
  );
}
