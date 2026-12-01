import React, { useState, useEffect } from 'react';
import type { SmartMeterReading } from '../../types';
import { api } from '../../services/api';

interface SmartMeterDataViewProps {
  customerId: string;
}

export const SmartMeterDataView: React.FC<SmartMeterDataViewProps> = ({ customerId }) => {
  const [readings, setReadings] = useState<SmartMeterReading[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [hourFilter, setHourFilter] = useState<string>('');
  const [uploadMsg, setUploadMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchReadings = async () => {
    setLoading(true);
    try {
      const data = await api.getReadings({
        customerId,
        hour: hourFilter !== '' ? parseInt(hourFilter) : undefined,
        search: search.trim() || undefined,
        page,
        limit
      });
      setReadings(data.readings || []);
      setTotal(data.total || 0);
    } catch (err: any) {
      console.error('Error fetching readings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [customerId, search, hourFilter]);

  useEffect(() => {
    fetchReadings();
  }, [customerId, page, search, hourFilter]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadMsg(null);

    try {
      const res = await api.uploadCsv(file);
      if (res.success) {
        setUploadMsg({ text: res.message || 'CSV imported successfully!', type: 'success' });
        fetchReadings();
      } else {
        setUploadMsg({ text: res.error || 'Failed to upload CSV.', type: 'error' });
      }
    } catch (err: any) {
      setUploadMsg({ text: err.message || 'Upload error occurred.', type: 'error' });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleReseed = async () => {
    if (!window.confirm('Reset and re-seed the smart meter dataset with fresh multi-customer records?')) return;
    setLoading(true);
    try {
      const res = await api.resetSeed();
      if (res.success) {
        setUploadMsg({ text: 'Database dataset successfully re-seeded!', type: 'success' });
        fetchReadings();
      }
    } catch (err: any) {
      setUploadMsg({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Upload and Control Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📡 Smart Meter Data Center & CSV Ingestion</h3>
            <div className="card-subtitle">
              High-frequency interval meter records, voltage profiles, and appliance proxy indicators
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <a href="/api/smart-meter/sample-csv" download className="btn btn-outline" style={{ fontSize: '0.82rem' }}>
              📥 Download Sample CSV
            </a>
            <button className="btn btn-secondary" style={{ fontSize: '0.82rem' }} onClick={handleReseed}>
              🔄 Re-Seed Dataset
            </button>
          </div>
        </div>

        {/* Upload Box */}
        <div
          style={{
            border: '2px dashed rgba(56, 189, 248, 0.25)',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center',
            backgroundColor: 'rgba(56, 189, 248, 0.02)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <div style={{ fontSize: '1.5rem' }}>📄</div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc' }}>
            Upload Custom Smart Meter CSV Data
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', maxWidth: '500px' }}>
            Supported headers: <code>timestamp, customer_id, power_kw, consumption_kwh, voltage_v, current_a, appliance_proxy</code>
          </div>

          <label className="btn btn-primary" style={{ cursor: 'pointer', marginTop: '6px' }}>
            {isUploading ? 'Uploading & Parsing...' : 'Select CSV File'}
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              disabled={isUploading}
              style={{ display: 'none' }}
            />
          </label>

          {uploadMsg && (
            <div
              style={{
                marginTop: '8px',
                padding: '8px 14px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                backgroundColor: uploadMsg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: uploadMsg.type === 'success' ? '#10b981' : '#ef4444',
                border: `1px solid ${uploadMsg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
              }}
            >
              {uploadMsg.text}
            </div>
          )}
        </div>
      </div>

      {/* Filter and Table Card */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '14px',
            marginBottom: '16px'
          }}
        >
          <div style={{ display: 'flex', gap: '12px', flex: 1, minWidth: '280px' }}>
            <input
              type="text"
              placeholder="Search appliance proxy, timestamp..."
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: '300px' }}
            />

            <select
              className="form-control"
              value={hourFilter}
              onChange={(e) => setHourFilter(e.target.value)}
              style={{ width: '160px' }}
            >
              <option value="">All Hours (0–23)</option>
              {Array.from({ length: 24 }).map((_, h) => (
                <option key={h} value={h}>
                  {h === 0 ? '12:00 AM' : h === 12 ? '12:00 PM' : h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`}
                </option>
              ))}
            </select>
          </div>

          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Showing <strong>{readings.length}</strong> of <strong>{total}</strong> readings for {customerId}
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Timestamp</th>
                <th>Hour</th>
                <th>Power (kW)</th>
                <th>Energy (kWh)</th>
                <th>Voltage (V)</th>
                <th>Current (A)</th>
                <th>Appliance Proxy / Disaggregation</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px' }}>
                    <div className="loading-spinner" />
                  </td>
                </tr>
              ) : readings.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                    No readings found matching filters.
                  </td>
                </tr>
              ) : (
                readings.map((r) => {
                  const isHighPeak = r.power_kw >= 4.5;
                  return (
                    <tr key={r.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: '#64748b' }}>#{r.id}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{r.timestamp}</td>
                      <td>
                        <span className="badge badge-neutral">{r.hour}:00</span>
                      </td>
                      <td>
                        <strong
                          style={{
                            fontFamily: 'var(--font-mono)',
                            color: isHighPeak ? '#ef4444' : r.power_kw >= 3.0 ? '#f59e0b' : '#38bdf8'
                          }}
                        >
                          {r.power_kw.toFixed(2)} kW
                        </strong>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{r.energy_kwh.toFixed(2)}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>{r.voltage_v.toFixed(1)} V</td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>{r.current_a.toFixed(2)} A</td>
                      <td>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.76rem',
                            backgroundColor: isHighPeak ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                            color: isHighPeak ? '#ef4444' : '#f8fafc',
                            border: `1px solid ${isHighPeak ? 'rgba(239, 68, 68, 0.3)' : 'rgba(148, 163, 184, 0.15)'}`
                          }}
                        >
                          {r.appliance_proxy || 'General household load'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(148, 163, 184, 0.12)'
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Page {page} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            >
              Previous
            </button>
            <button
              className="btn btn-secondary"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
