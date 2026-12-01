import React, { useState, useEffect } from 'react';
import type { HistoryItem } from '../../types';
import { api } from '../../services/api';

interface HistoryViewProps {
  customerId: string;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ customerId }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await api.getHistory(customerId);
        setHistory(data);
      } catch (err: any) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [customerId]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📜 Historical Audit & Peak Intervention Log</h3>
            <div className="card-subtitle">
              Chronological ledger of past demand-response events, interventions, and customer feedback for {customerId}
            </div>
          </div>
          <span className="badge badge-neutral">{history.length} Events Logged</span>
        </div>

        {/* History Table */}
        <div className="table-responsive" style={{ marginTop: '12px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Peak Risk</th>
                <th>Peak Window</th>
                <th>Pred / Actual Peak</th>
                <th>Net Shaving</th>
                <th>Primary Cause</th>
                <th>Intervention Strategy</th>
                <th>Rebound Status</th>
                <th>Customer Feedback</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '32px' }}>
                    <div className="loading-spinner" />
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                    No historical peak events recorded yet.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{item.date}</td>
                    <td>
                      <span className={`badge ${item.riskLevel === 'HIGH' ? 'badge-high' : item.riskLevel === 'MEDIUM' ? 'badge-medium' : 'badge-safe'}`}>
                        {item.peakRiskScore}% ({item.riskLevel})
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{item.peakTime}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {item.predictedPeakKw.toFixed(1)} kW / <strong style={{ color: '#10b981' }}>{item.actualPeakKw.toFixed(1)} kW</strong>
                    </td>
                    <td>
                      <strong style={{ fontFamily: 'var(--font-mono)', color: '#10b981' }}>
                        -{item.peakReductionKw.toFixed(1)} kW
                      </strong>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{item.mainCause}</td>
                    <td style={{ fontSize: '0.78rem', color: '#f8fafc' }}>{item.intervention}</td>
                    <td>
                      <span className={`badge ${item.reboundDetected ? 'badge-high' : 'badge-safe'}`}>
                        {item.reboundDetected ? '⚠️ Rebound' : '✅ Safe'}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          color: '#f8fafc'
                        }}
                      >
                        {item.customerFeedback}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
