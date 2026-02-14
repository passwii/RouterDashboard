import { useQuery } from '@tanstack/react-query';
import { createClient } from './client';

const client = createClient();
const REFRESH_INTERVAL = parseInt(import.meta.env.VITE_API_REFRESH_INTERVAL || '5000');

export const useSystemResource = () => {
  return useQuery({
    queryKey: ['systemResource'],
    queryFn: () => client.getSystemResource(),
    refetchInterval: REFRESH_INTERVAL,
    retry: 3,
  });
};

export const useInterfaces = () => {
  return useQuery({
    queryKey: ['interfaces'],
    queryFn: () => client.getInterfaces(),
    refetchInterval: REFRESH_INTERVAL,
    retry: 3,
  });
};

export const useInterfaceStats = () => {
  return useQuery({
    queryKey: ['interfaceStats'],
    queryFn: () => client.getInterfaceStats(),
    refetchInterval: REFRESH_INTERVAL,
    retry: 3,
  });
};

export const useTrafficMonitor = (interfaceNames: string[]) => {
  return useQuery({
    queryKey: ['traffic', interfaceNames],
    queryFn: () => client.monitorTraffic(interfaceNames),
    refetchInterval: 2000,
    enabled: interfaceNames.length > 0,
    retry: 3,
  });
};

export const useDhcpLeases = () => {
  return useQuery({
    queryKey: ['dhcpLeases'],
    queryFn: () => client.getDhcpLeases(),
    refetchInterval: REFRESH_INTERVAL,
    retry: 3,
  });
};

export const useConnections = () => {
  return useQuery({
    queryKey: ['connections'],
    queryFn: () => client.getConnections(),
    refetchInterval: REFRESH_INTERVAL,
    retry: 3,
  });
};
