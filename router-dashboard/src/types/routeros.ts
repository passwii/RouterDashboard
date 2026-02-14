export interface SystemResource {
  'architecture-name': string;
  'board-name': string;
  'cpu-count': string;
  'cpu-load': string;
  'free-memory': string;
  'total-memory': string;
  'free-hdd-space': string;
  'total-hdd-space': string;
  uptime: string;
  version: string;
  'factory-firmware': string;
  'firmware-type': string;
  'cpu-frequency': string;
  'write-sect-since-reboot': string;
  'write-sect-total': string;
  'bad-blocks': string;
}

export interface Interface {
  '.id': string;
  name: string;
  type: string;
  mtu: string;
  'actual-mtu': string;
  running: string;
  disabled: string;
  'link-downs'?: string;
}

export interface InterfaceStats {
  name: string;
  'rx-byte': string;
  'tx-byte': string;
  'rx-packet': string;
  'tx-packet': string;
  'tx-queue-drop'?: string;
  'fp-rx-byte'?: string;
  'fp-tx-byte'?: string;
}

export interface TrafficData {
  name: string;
  'rx-bits-per-second': number;
  'tx-bits-per-second': number;
  'rx-packets-per-second': number;
  'tx-packets-per-second': number;
  'fp-rx-bits-per-second'?: number;
  'fp-tx-bits-per-second'?: number;
}

export interface DhcpLease {
  '.id': string;
  address: string;
  'mac-address': string;
  'client-id'?: string;
  status: string;
  'last-seen': string;
  'host-name'?: string;
  comment?: string;
  'server'?: string;
  'address-lists'?: string;
}

export interface FirewallConnection {
  '.id': string;
  'connection-mark'?: string;
  'connection-type'?: string;
  'src-address': string;
  'dst-address': string;
  protocol: string;
  'src-port'?: string;
  'dst-port'?: string;
  'connection-state': string;
  timeout: string;
  'orig-bytes'?: string;
  'repl-bytes'?: string;
  'orig-packets'?: string;
  'repl-packets'?: string;
}

export interface RouterConfig {
  host: string;
  port: number;
  user: string;
  password: string;
}
