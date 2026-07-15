import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onScanStart: (options: any) => void;
  onScanStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onScanStart, onScanStop, isScanning, progress }) => {
  const [targets, setTargets] = useState('192.168.1.1\n192.168.1.2\n192.168.1.3');
  const [count, setCount] = useState(3);
  const [interval, setInterval] = useState(100);
  const [timeout, setTimeout] = useState(1000);
  const [size, setSize] = useState(56);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onScanStop();
    } else {
      const targetList = targets.split('\n').map(t => t.trim()).filter(t => t.length > 0);
      onScanStart({
        targets: targetList,
        count: count > 0 ? count : undefined,
        interval: interval > 0 ? interval : undefined,
        timeout: timeout > 0 ? timeout : undefined,
        size: size > 0 ? size : undefined
      });
    }
  };

  return (
    <div className="scan-panel glass-panel">
      <h2 className="panel-title">fping Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Targets (one per line)</label>
          <textarea value={targets} onChange={(e) => setTargets(e.target.value)} placeholder="192.168.1.1&#10;192.168.1.2&#10;192.168.1.3" className="glass-input neon-input" rows={5} disabled={isScanning} style={{ fontFamily: 'monospace' }} />
        </div>
        <div className="form-group">
          <label className="form-label">Count: {count}</label>
          <input type="range" min="1" max="100" value={count} onChange={(e) => setCount(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Interval: {interval}ms</label>
          <input type="range" min="10" max="1000" value={interval} onChange={(e) => setInterval(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Timeout: {timeout}ms</label>
          <input type="range" min="100" max="5000" value={timeout} onChange={(e) => setTimeout(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Packet Size: {size} bytes</label>
          <input type="range" min="32" max="65507" value={size} onChange={(e) => setSize(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button type="submit" className={`scan-button neon-button ${isScanning ? 'pulsing' : ''}`}>
          {isScanning ? 'Stop Ping' : 'Start fping Scan'}
        </button>
      </form>
    </div>
  );
};
