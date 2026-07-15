import React from 'react';
import './ResultsPanel.css';

interface ResultsPanelProps {
  result: any;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="results-panel glass-panel">
        <h2 className="panel-title">Ping Results</h2>
        <div className="empty-state">
          <div className="empty-icon">📡</div>
          <h3>No Results Yet</h3>
          <p>Start an fping scan to see ping results.</p>
        </div>
      </div>
    );
  }

  const aliveCount = result.hosts?.filter((h: any) => h.status === 'alive').length || 0;
  const deadCount = result.hosts?.filter((h: any) => h.status === 'dead').length || 0;
  const unreachableCount = result.hosts?.filter((h: any) => h.status === 'unreachable').length || 0;

  return (
    <div className="results-panel glass-panel">
      <h2 className="panel-title">Ping Results</h2>
      <div className="results-summary">
        <div className="summary-item">
          <strong>Status:</strong> <span className={`status-${result.status}`}>{result.status}</span>
        </div>
        {result.duration && (
          <div className="summary-item">
            <strong>Duration:</strong> {result.duration} seconds
          </div>
        )}
        {result.hosts && (
          <div className="summary-item">
            <strong>Total Hosts:</strong> {result.hosts.length}
          </div>
        )}
        <div className="summary-item">
          <strong>Alive:</strong> <span style={{ color: '#00ff00' }}>{aliveCount}</span> | 
          <strong> Dead:</strong> <span style={{ color: '#ff0000' }}>{deadCount}</span> | 
          <strong> Unreachable:</strong> <span style={{ color: '#ffaa00' }}>{unreachableCount}</span>
        </div>
      </div>

      <div className="results-content">
        {result.hosts && result.hosts.length > 0 ? (
          <div className="hosts-section">
            <h3 style={{ color: '#00ffff', marginBottom: '15px' }}>Ping Results</h3>
            <div className="hosts-list" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <table className="hosts-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(0, 255, 255, 0.3)' }}>
                    <th style={{ padding: '10px', textAlign: 'left', color: '#00ffff' }}>IP Address</th>
                    <th style={{ padding: '10px', textAlign: 'left', color: '#00ffff' }}>Hostname</th>
                    <th style={{ padding: '10px', textAlign: 'left', color: '#00ffff' }}>Status</th>
                    <th style={{ padding: '10px', textAlign: 'left', color: '#00ffff' }}>Avg Time</th>
                    <th style={{ padding: '10px', textAlign: 'left', color: '#00ffff' }}>Min/Max</th>
                    <th style={{ padding: '10px', textAlign: 'left', color: '#00ffff' }}>Packet Loss</th>
                  </tr>
                </thead>
                <tbody>
                  {result.hosts.map((host: any, index: number) => (
                    <tr key={index} style={{ borderBottom: '1px solid rgba(0, 255, 255, 0.1)' }}>
                      <td style={{ padding: '10px' }}>{host.ip}</td>
                      <td style={{ padding: '10px' }}>{host.hostname || 'N/A'}</td>
                      <td style={{ padding: '10px' }}>
                        <span style={{ 
                          color: host.status === 'alive' ? '#00ff00' : host.status === 'dead' ? '#ff0000' : '#ffaa00',
                          fontWeight: 'bold'
                        }}>
                          {host.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '10px' }}>{host.avgTime ? `${host.avgTime}ms` : 'N/A'}</td>
                      <td style={{ padding: '10px' }}>
                        {host.minTime && host.maxTime ? `${host.minTime}ms / ${host.maxTime}ms` : 'N/A'}
                      </td>
                      <td style={{ padding: '10px' }}>{host.packetLoss !== undefined ? `${host.packetLoss.toFixed(1)}%` : 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📡</div>
            <h3>No Hosts Found</h3>
            <p>No hosts responded to ping requests.</p>
          </div>
        )}
      </div>
    </div>
  );
};
