export function formatBytes(bytes: string | number | undefined): string {
  if (!bytes || bytes === '0') return '0 B';
  const numBytes = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = numBytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

export function formatBits(bits: number | string | undefined): string {
  if (!bits || bits === '0' || bits === 0) return '0 bps';
  const numBits = typeof bits === 'string' ? parseInt(bits, 10) : bits;
  const units = ['bps', 'Kbps', 'Mbps', 'Gbps'];
  let size = numBits;
  let unitIndex = 0;

  while (size >= 1000 && unitIndex < units.length - 1) {
    size /= 1000;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

export function formatUptime(uptime: string): string {
  if (!uptime) return 'N/A';
  return uptime.replace(/([dhms])/g, '$1 ').trim();
}

export function parseInterfaceSpeed(rxBps: number, txBps: number): { rx: number; tx: number; unit: string } {
  const maxBps = Math.max(rxBps, txBps);
  let unit = 'bps';
  let divisor = 1;

  if (maxBps >= 1000000000) {
    unit = 'Gbps';
    divisor = 1000000000;
  } else if (maxBps >= 1000000) {
    unit = 'Mbps';
    divisor = 1000000;
  } else if (maxBps >= 1000) {
    unit = 'Kbps';
    divisor = 1000;
  }

  return {
    rx: rxBps / divisor,
    tx: txBps / divisor,
    unit,
  };
}
