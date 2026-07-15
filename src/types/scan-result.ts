export interface FpingResult {
  id: string;
  targets: string[];
  startTime: Date;
  endTime?: Date;
  duration?: number;
  hosts: PingHost[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  error?: string;
}

export interface PingHost {
  id: string;
  ip: string;
  hostname?: string;
  status: 'alive' | 'dead' | 'unreachable';
  avgTime?: number;
  minTime?: number;
  maxTime?: number;
  packetLoss?: number;
  timestamp: Date;
}

export interface FpingOptions {
  targets: string[];
  count?: number;
  interval?: number;
  timeout?: number;
  size?: number;
  verbose?: boolean;
}

