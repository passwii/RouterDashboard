import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type {
  SystemResource,
  Interface,
  InterfaceStats,
  TrafficData,
  DhcpLease,
  FirewallConnection,
  RouterConfig,
} from '../types/routeros';

export class RouterOSClient {
  private client: AxiosInstance;
  private config: RouterConfig;

  constructor(config: RouterConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: '/rest',
      auth: {
        username: config.user,
        password: config.password,
      },
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          return Promise.reject(new Error('Authentication failed. Please check your credentials.'));
        }
        if (error.code === 'ECONNREFUSED' || error.code === 'EHOSTUNREACH') {
          return Promise.reject(new Error(`Cannot connect to RouterOS at ${this.config.host}:${this.config.port}. Please check if the router is accessible.`));
        }
        return Promise.reject(error);
      }
    );
  }

  async getSystemResource(): Promise<SystemResource> {
    const response = await this.client.get('/system/resource');
    return Array.isArray(response.data) ? response.data[0] : response.data;
  }

  async getInterfaces(): Promise<Interface[]> {
    const response = await this.client.get('/interface');
    return Array.isArray(response.data) ? response.data : [response.data];
  }

  async getInterfaceStats(): Promise<InterfaceStats[]> {
    const interfaces = await this.getInterfaces();
    const stats: InterfaceStats[] = [];

    for (const iface of interfaces) {
      try {
        const response = await this.client.get(`/interface/${iface.name}`);
        const data = Array.isArray(response.data) ? response.data[0] : response.data;
        stats.push({
          name: iface.name,
          'rx-byte': data['rx-byte'] || '0',
          'tx-byte': data['tx-byte'] || '0',
          'rx-packet': data['rx-packet'] || '0',
          'tx-packet': data['tx-packet'] || '0',
        });
      } catch {
        stats.push({
          name: iface.name,
          'rx-byte': '0',
          'tx-byte': '0',
          'rx-packet': '0',
          'tx-packet': '0',
        });
      }
    }

    return stats;
  }

  async monitorTraffic(interfaceNames: string[]): Promise<TrafficData[]> {
    const trafficData: TrafficData[] = [];

    for (const name of interfaceNames) {
      try {
        const response = await this.client.get(`/interface/${name}`);
        const data = Array.isArray(response.data) ? response.data[0] : response.data;

        const rxBps = parseInt(data['rx-byte'] || '0', 10);
        const txBps = parseInt(data['tx-byte'] || '0', 10);

        trafficData.push({
          name,
          'rx-bits-per-second': rxBps > 0 ? rxBps * 8 : 0,
          'tx-bits-per-second': txBps > 0 ? txBps * 8 : 0,
          'rx-packets-per-second': parseInt(data['rx-packet'] || '0', 10),
          'tx-packets-per-second': parseInt(data['tx-packet'] || '0', 10),
        });
      } catch {
        trafficData.push({
          name,
          'rx-bits-per-second': 0,
          'tx-bits-per-second': 0,
          'rx-packets-per-second': 0,
          'tx-packets-per-second': 0,
        });
      }
    }

    return trafficData;
  }

  async getDhcpLeases(): Promise<DhcpLease[]> {
    const response = await this.client.get('/ip/dhcp-server/lease');
    const data = Array.isArray(response.data) ? response.data : response.data ? [response.data] : [];
    return data;
  }

  async getConnections(): Promise<FirewallConnection[]> {
    const response = await this.client.get('/ip/firewall/connection');
    const data = Array.isArray(response.data) ? response.data : response.data ? [response.data] : [];
    return data;
  }
}

export const createClient = (): RouterOSClient => {
  const config: RouterConfig = {
    host: import.meta.env.VITE_ROUTER_HOST || '192.168.100.1',
    port: parseInt(import.meta.env.VITE_ROUTER_PORT || '80'),
    user: import.meta.env.VITE_ROUTER_USER || 'admin',
    password: import.meta.env.VITE_ROUTER_PASS || '',
  };
  return new RouterOSClient(config);
};
