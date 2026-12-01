import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

interface PreprocessingViewProps {
  customerId: string;
}

interface HadoopSummary {
  customerId: string;
  totalRecords: number;
  validRecords: number;
  missingValues: number;
  duplicateRecords: number;
  invalidRecords: number;
  outliersDetected: number;
  dataQualityPct: number;
  isPreprocessed: boolean;
  source: string;
  processedPath: string;
  actionsPerformed: string[];
}

interface HadoopReading {
  customer_id?: string;
  date?: string;
  day?: string;
  weekday?: string;
  hour?: number;
  timestamp?: string;
  base_load_kw?: number | null;
  ev_load_kw?: number | null;
  hvac_load_kw?: number | null;
  water_heater_kw?: number | null;
  washing_machine_kw?: number | null;
  flexible_load_kw?: number | null;
  total_load_kw?: number | null;
  feeder_capacity_kw?: number | null;
  tou_period?: string;
  peak_flag?: number | null;
  daily_peak_kw?: number | null;
  daily_peak_hour?: number | null;
  next_hour_load_kw?: number | null;
}

export const PreprocessingView: React.FC<PreprocessingViewProps> = ({
  customerId
}) => {
  const [summary, setSummary] =
    useState<HadoopSummary | null>(null);

  const [readings, setReadings] =
    useState<HadoopReading[]>([]);

  const [running, setRunning] = useState(false);

  const [loadingDataset, setLoadingDataset] =
    useState(false);

  const [loadingSummary, setLoadingSummary] =
    useState(false);

  const [hadoopAvailable, setHadoopAvailable] =
    useState<boolean | null>(null);

  const [datasetExists, setDatasetExists] =
    useState<boolean | null>(null);

  const [statusMsg, setStatusMsg] =
    useState<string | null>(null);

  const [datasetError, setDatasetError] =
    useState<string | null>(null);

  /*
   * Fetch Hadoop status
   */
  const fetchHadoopStatus = async () => {
    try {
      const status = await api.getHadoopStatus();

      setHadoopAvailable(status.hdfsAvailable);
      setDatasetExists(status.rawDatasetExists);
    } catch (err: any) {
      console.error(
        'Error checking Hadoop status:',
        err
      );

      setHadoopAvailable(false);
      setDatasetExists(false);
    }
  };

  /*
   * Fetch Hadoop preprocessing summary
   */
  const fetchHadoopSummary = async () => {
    setLoadingSummary(true);

    try {
      const result =
        await api.getHadoopPreprocessingSummary(
          customerId
        );

      if (result.success) {
        setSummary(result.summary);
      }
    } catch (err: any) {
      console.error(
        'Error fetching Hadoop preprocessing summary:',
        err
      );
    } finally {
      setLoadingSummary(false);
    }
  };

  /*
   * Fetch smart-meter dataset directly from HDFS
   */
  const fetchDataset = async () => {
    setLoadingDataset(true);
    setDatasetError(null);

    try {
      const response =
        await api.getHadoopReadings(
          customerId,
          1,
          25
        );

      const mappedReadings: HadoopReading[] =
        response.readings.map((reading) => ({
          customer_id:
            reading.customer_id,

          date:
            reading.date,

          day:
            reading.day,

          weekday:
            reading.weekday,

          hour:
            reading.hour,

          timestamp:
            reading.timestamp,

          base_load_kw:
            reading.base_load_kw,

          ev_load_kw:
            reading.ev_load_kw,

          hvac_load_kw:
            reading.hvac_load_kw,

          water_heater_kw:
            reading.water_heater_kw,

          washing_machine_kw:
            reading.washing_machine_kw,

          flexible_load_kw:
            reading.flexible_load_kw,

          total_load_kw:
            reading.total_load_kw,

          feeder_capacity_kw:
            reading.feeder_capacity_kw,

          tou_period:
            reading.tou_period,

          peak_flag:
            reading.peak_flag,

          daily_peak_kw:
            reading.daily_peak_kw,

          daily_peak_hour:
            reading.daily_peak_hour,

          next_hour_load_kw:
            reading.next_hour_load_kw
        }));

      setReadings(mappedReadings);
    } catch (err: any) {
      console.error(
        'Error fetching HDFS dataset:',
        err
      );

      setDatasetError(
        err?.message ||
          'Unable to load smart-meter dataset from HDFS.'
      );
    } finally {
      setLoadingDataset(false);
    }
  };

  /*
   * Load Hadoop information when customer changes
   */
  useEffect(() => {
    fetchHadoopStatus();
    fetchHadoopSummary();
    fetchDataset();
  }, [customerId]);

  /*
   * Run Hadoop preprocessing
   */
  const handleRunPreprocessing = async () => {
    setRunning(true);
    setStatusMsg(null);

    try {
      const res =
        await api.runHadoopPreprocessing(
          customerId
        );

      if (res.success) {
        setSummary(res.summary);

        setStatusMsg(
          res.message ||
            'Hadoop preprocessing completed successfully.'
        );

        await fetchHadoopStatus();
        await fetchHadoopSummary();
        await fetchDataset();
      } else {
        setStatusMsg(
          res.message ||
            'Hadoop preprocessing could not be completed.'
        );
      }
    } catch (err: any) {
      console.error(
        'Error executing Hadoop preprocessing:',
        err
      );

      setStatusMsg(
        `Error executing Hadoop pipeline: ${
          err?.message || 'Unknown error'
        }`
      );
    } finally {
      setRunning(false);
    }
  };

  /*
   * Format timestamp
   */
  const formatTimestamp = (
    timestamp?: string
  ) => {
    if (!timestamp) return '--';

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return timestamp;
    }

    return date.toLocaleString();
  };

  /*
   * Format number safely
   */
  const formatNumber = (
    value: number | null | undefined,
    digits = 2
  ) => {
    if (
      value === undefined ||
      value === null ||
      Number.isNaN(Number(value))
    ) {
      return '--';
    }

    return Number(value).toFixed(digits);
  };

  /*
   * Determine QA status
   */
  const getQaStatus = (
    reading: HadoopReading
  ) => {
    const totalLoad = Number(
      reading.total_load_kw ?? 0
    );

    const feederCapacity = Number(
      reading.feeder_capacity_kw ?? 7.5
    );

    if (totalLoad > feederCapacity) {
      return {
        label: 'OVER CAPACITY',
        className: 'badge badge-danger'
      };
    }

    if (
      reading.peak_flag === 1 ||
      totalLoad >= feederCapacity * 0.8
    ) {
      return {
        label: 'PEAK',
        className: 'badge badge-warning'
      };
    }

    return {
      label: 'CLEAN',
      className: 'badge badge-safe'
    };
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}
    >
      {/* HEADER */}

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              🧹 Data Preprocessing & Quality Assurance Pipeline
            </h3>

            <div className="card-subtitle">
              Hadoop / HDFS-based smart-meter data quality
              analysis for{' '}
              <strong>{customerId}</strong>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleRunPreprocessing}
            disabled={
              running || !hadoopAvailable
            }
            style={{
              minWidth: '220px'
            }}
          >
            {running
              ? 'Executing Hadoop Pipeline...'
              : '⚡ Run Hadoop Preprocessing'}
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginTop: '16px'
          }}
        >
          <span
            className={
              hadoopAvailable
                ? 'badge badge-safe'
                : 'badge badge-danger'
            }
          >
            {hadoopAvailable
              ? '✓ Hadoop / HDFS Connected'
              : '✕ Hadoop / HDFS Unavailable'}
          </span>

          <span
            className={
              datasetExists
                ? 'badge badge-safe'
                : 'badge badge-warning'
            }
          >
            {datasetExists
              ? '✓ HDFS Dataset Found'
              : '⚠ HDFS Dataset Not Found'}
          </span>
        </div>

        {statusMsg && (
          <div
            style={{
              marginTop: '16px',
              padding: '12px 16px',
              borderRadius: '8px',
              backgroundColor:
                'rgba(16, 185, 129, 0.12)',
              border:
                '1px solid rgba(16, 185, 129, 0.3)',
              color: '#10b981',
              fontSize: '0.84rem'
            }}
          >
            ✅ {statusMsg}
          </div>
        )}
      </div>

      {/* QUALITY KPI CARDS */}

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span>Total Records Ingested</span>
            <span>📊</span>
          </div>

          <div className="metric-value">
            {loadingSummary
              ? '...'
              : summary?.totalRecords ?? 0}
          </div>

          <div className="metric-sub">
            Records read from HDFS
          </div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Valid Records</span>
            <span>✓</span>
          </div>

          <div className="metric-value">
            {loadingSummary
              ? '...'
              : summary?.validRecords ?? 0}
          </div>

          <div className="metric-sub">
            Validated against required columns
          </div>
        </div>

        <div className="metric-card safe">
          <div className="metric-header">
            <span>Overall Data Quality</span>
            <span>🛡️</span>
          </div>

          <div className="metric-value">
            {loadingSummary
              ? '...'
              : `${summary?.dataQualityPct ?? 0}%`}
          </div>

          <div className="metric-sub">
            {summary?.isPreprocessed
              ? 'Hadoop processing completed'
              : 'HDFS quality baseline'}
          </div>
        </div>

        <div
          className={`metric-card ${
            (summary?.missingValues || 0) > 0
              ? 'medium'
              : 'safe'
          }`}
        >
          <div className="metric-header">
            <span>Missing Values</span>
            <span>⚠️</span>
          </div>

          <div className="metric-value">
            {summary?.missingValues ?? 0}
          </div>

          <div className="metric-sub">
            Missing fields detected in HDFS
          </div>
        </div>

        <div
          className={`metric-card ${
            (summary?.duplicateRecords || 0) > 0
              ? 'medium'
              : 'safe'
          }`}
        >
          <div className="metric-header">
            <span>Duplicate Timestamps</span>
            <span>📑</span>
          </div>

          <div className="metric-value">
            {summary?.duplicateRecords ?? 0}
          </div>

          <div className="metric-sub">
            Duplicate records detected
          </div>
        </div>

        <div
          className={`metric-card ${
            (summary?.outliersDetected || 0) > 0
              ? 'high'
              : 'safe'
          }`}
        >
          <div className="metric-header">
            <span>Outliers Detected</span>
            <span>🎯</span>
          </div>

          <div className="metric-value">
            {summary?.outliersDetected ?? 0}
          </div>

          <div className="metric-sub">
            Detected using IQR analysis
          </div>
        </div>
      </div>

      {/* HDFS DATASET INFORMATION */}

      {summary && (
        <div className="card">
          <h3
            className="card-title"
            style={{
              marginBottom: '16px'
            }}
          >
            🗂️ HDFS Dataset Information
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '14px'
            }}
          >
            <div style={infoBoxStyle}>
              <div style={infoLabelStyle}>
                SOURCE
              </div>

              <div style={infoValueStyle}>
                {summary.source}
              </div>
            </div>

            <div style={infoBoxStyle}>
              <div style={infoLabelStyle}>
                PROCESSED PATH
              </div>

              <div style={infoValueStyle}>
                {summary.processedPath}
              </div>
            </div>

            <div style={infoBoxStyle}>
              <div style={infoLabelStyle}>
                PROCESSING STATUS
              </div>

              <div
                style={{
                  color:
                    summary.isPreprocessed
                      ? '#10b981'
                      : '#f59e0b',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                {summary.isPreprocessed
                  ? '✓ Processed'
                  : '○ Not Yet Processed'}
              </div>
            </div>

            <div style={infoBoxStyle}>
              <div style={infoLabelStyle}>
                CUSTOMER
              </div>

              <div
                style={{
                  color: '#38bdf8',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                {summary.customerId}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DATASET OUTPUT */}

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '18px',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <div>
            <h3 className="card-title">
              📈 Smart-Meter Dataset Output
            </h3>

            <div className="card-subtitle">
              Electrical load records associated with{' '}
              <strong>{customerId}</strong>
            </div>
          </div>

          <button
            className="btn btn-secondary"
            onClick={fetchDataset}
            disabled={loadingDataset}
          >
            {loadingDataset
              ? 'Refreshing...'
              : '↻ Refresh Dataset'}
          </button>
        </div>

        <div
          style={{
            padding: '14px 16px',
            marginBottom: '18px',
            borderRadius: '8px',
            background:
              'rgba(56, 189, 248, 0.08)',
            border:
              '1px solid rgba(56, 189, 248, 0.20)',
            color: '#cbd5e1',
            fontSize: '0.82rem',
            lineHeight: 1.5
          }}
        >
          <strong style={{ color: '#38bdf8' }}>
            HDFS Processing Result:
          </strong>{' '}
          The quality metrics above are calculated from the
          PeakGuard-X smart-meter dataset stored in HDFS.
          The table shows smart-meter records read directly
          from HDFS through the Hadoop backend API.
        </div>

        {datasetError && (
          <div
            style={{
              padding: '14px',
              borderRadius: '8px',
              background:
                'rgba(239, 68, 68, 0.10)',
              border:
                '1px solid rgba(239, 68, 68, 0.25)',
              color: '#f87171'
            }}
          >
            ⚠️ {datasetError}
          </div>
        )}

        {loadingDataset && (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              color: '#94a3b8'
            }}
          >
            Loading smart-meter dataset from HDFS...
          </div>
        )}

        {!loadingDataset &&
          !datasetError &&
          readings.length > 0 && (
            <div
              style={{
                overflowX: 'auto',
                borderRadius: '10px',
                border:
                  '1px solid rgba(148, 163, 184, 0.14)'
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  minWidth: '1450px',
                  fontSize: '0.76rem'
                }}
              >
                <thead>
                  <tr
                    style={{
                      background:
                        'rgba(15, 23, 42, 0.95)'
                    }}
                  >
                    <th style={tableHeaderStyle}>
                      #
                    </th>

                    <th style={tableHeaderStyle}>
                      Timestamp
                    </th>

                    <th style={tableHeaderStyle}>
                      Date
                    </th>

                    <th style={tableHeaderStyle}>
                      Hour
                    </th>

                    <th style={tableHeaderStyle}>
                      Base Load
                    </th>

                    <th style={tableHeaderStyle}>
                      EV Load
                    </th>

                    <th style={tableHeaderStyle}>
                      HVAC Load
                    </th>

                    <th style={tableHeaderStyle}>
                      Water Heater
                    </th>

                    <th style={tableHeaderStyle}>
                      Washing Machine
                    </th>

                    <th style={tableHeaderStyle}>
                      Flexible Load
                    </th>

                    <th style={tableHeaderStyle}>
                      Total Load
                    </th>

                    <th style={tableHeaderStyle}>
                      Feeder Capacity
                    </th>

                    <th style={tableHeaderStyle}>
                      TOU Period
                    </th>

                    <th style={tableHeaderStyle}>
                      Peak Flag
                    </th>

                    <th style={tableHeaderStyle}>
                      QA Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {readings.map(
                    (reading, index) => {
                      const qa =
                        getQaStatus(reading);

                      return (
                        <tr
                          key={`${reading.timestamp}-${index}`}
                          style={{
                            borderTop:
                              '1px solid rgba(148, 163, 184, 0.10)'
                          }}
                        >
                          <td style={tableCellStyle}>
                            {index + 1}
                          </td>

                          <td
                            style={{
                              ...tableCellStyle,
                              color: '#e2e8f0'
                            }}
                          >
                            {formatTimestamp(
                              reading.timestamp
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {reading.date || '--'}
                          </td>

                          <td
                            style={{
                              ...tableCellStyle,
                              color: '#38bdf8',
                              fontWeight: 600
                            }}
                          >
                            {reading.hour !==
                            undefined
                              ? `${String(
                                  reading.hour
                                ).padStart(
                                  2,
                                  '0'
                                )}:00`
                              : '--'}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.base_load_kw
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.ev_load_kw
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.hvac_load_kw
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.water_heater_kw
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.washing_machine_kw
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.flexible_load_kw
                            )}
                          </td>

                          <td
                            style={{
                              ...tableCellStyle,
                              color: '#f8fafc',
                              fontWeight: 700
                            }}
                          >
                            {formatNumber(
                              reading.total_load_kw
                            )}
                          </td>

                          <td style={tableCellStyle}>
                            {formatNumber(
                              reading.feeder_capacity_kw
                            )}
                          </td>

                          <td
                            style={{
                              ...tableCellStyle,
                              color: '#cbd5e1'
                            }}
                          >
                            {reading.tou_period ||
                              '--'}
                          </td>

                          <td style={tableCellStyle}>
                            {reading.peak_flag !==
                              undefined &&
                            reading.peak_flag !==
                              null
                              ? reading.peak_flag
                              : '--'}
                          </td>

                          <td style={tableCellStyle}>
                            <span
                              className={
                                qa.className
                              }
                            >
                              {qa.label}
                            </span>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}

        {!loadingDataset &&
          !datasetError &&
          readings.length === 0 && (
            <div className="empty-state">
              No dataset records available for this
              customer.
            </div>
          )}

        {readings.length > 0 && (
          <div
            style={{
              marginTop: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#64748b',
              fontSize: '0.74rem',
              flexWrap: 'wrap',
              gap: '8px'
            }}
          >
            <span>
              Showing {readings.length} HDFS
              dataset records
            </span>

            <span>
              Customer: {customerId}
            </span>
          </div>
        )}
      </div>

      {/* PIPELINE STEPS & AUDIT TRAIL */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px'
        }}
      >
        <div className="card">
          <h3
            className="card-title"
            style={{
              marginBottom: '16px'
            }}
          >
            ⚙️ Hadoop Data Quality Operations
          </h3>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            {[
              {
                title:
                  '1. HDFS Dataset Ingestion',
                desc:
                  'Reads the PeakGuard-X smart-meter CSV dataset directly from the configured HDFS raw-data path.',
                status: 'Active'
              },
              {
                title:
                  '2. Required Column Validation',
                desc:
                  'Validates the smart-meter dataset structure and required electrical-load fields before analytics.',
                status: 'Active'
              },
              {
                title:
                  '3. Timestamp Duplicate Detection',
                desc:
                  'Checks all available smart-meter timestamps for duplicate records.',
                status: 'Active'
              },
              {
                title:
                  '4. IQR Outlier Detection',
                desc:
                  'Analyzes total_load_kw using the Interquartile Range method and reports statistical outliers.',
                status: 'Active'
              },
              {
                title:
                  '5. Processed HDFS Dataset',
                desc:
                  'Stores the preprocessing output under the configured HDFS processed-data path.',
                status: 'Active'
              }
            ].map((step, idx) => (
              <div
                key={idx}
                style={{
                  background:
                    'rgba(255, 255, 255, 0.02)',
                  border:
                    '1px solid rgba(148, 163, 184, 0.12)',
                  borderRadius: '8px',
                  padding: '12px 14px'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent:
                      'space-between',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <span
                    style={{
                      fontWeight: 600,
                      color: '#f8fafc',
                      fontSize: '0.86rem'
                    }}
                  >
                    {step.title}
                  </span>

                  <span className="badge badge-safe">
                    {step.status}
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '0.78rem',
                    color: '#94a3b8',
                    marginTop: '6px',
                    lineHeight: 1.45
                  }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3
            className="card-title"
            style={{
              marginBottom: '16px'
            }}
          >
            📜 Hadoop Pipeline Audit Log
          </h3>

          {summary?.actionsPerformed &&
          summary.actionsPerformed.length >
            0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              {summary.actionsPerformed.map(
                (action, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems:
                        'flex-start',
                      gap: '10px',
                      fontSize: '0.82rem',
                      color: '#94a3b8',
                      padding: '8px 12px',
                      background:
                        'rgba(0, 0, 0, 0.2)',
                      borderRadius: '6px',
                      borderLeft:
                        '3px solid #38bdf8'
                    }}
                  >
                    <span
                      style={{
                        color: '#38bdf8',
                        fontWeight: 700
                      }}
                    >
                      ›
                    </span>

                    <span>{action}</span>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="empty-state">
              No Hadoop preprocessing actions
              recorded yet. Click "Run Hadoop
              Preprocessing" above.
            </div>
          )}

          <div
            className="academic-callout"
            style={{
              marginTop: '20px'
            }}
          >
            <strong>
              Research Note:
            </strong>{' '}
            The current Hadoop pipeline performs
            dataset validation, duplicate detection
            and IQR-based outlier detection. Missing
            values and outliers are currently
            reported for quality assessment; they are
            not yet claimed as imputed or clamped.
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   INFORMATION BOX STYLES
========================================================= */

const infoBoxStyle: React.CSSProperties = {
  padding: '14px',
  borderRadius: '8px',
  background:
    'rgba(255, 255, 255, 0.025)',
  border:
    '1px solid rgba(148, 163, 184, 0.12)'
};

const infoLabelStyle: React.CSSProperties = {
  color: '#64748b',
  fontSize: '0.72rem',
  marginBottom: '6px'
};

const infoValueStyle: React.CSSProperties = {
  color: '#e2e8f0',
  fontSize: '0.78rem',
  wordBreak: 'break-all'
};

/* =========================================================
   TABLE STYLES
========================================================= */

const tableHeaderStyle: React.CSSProperties = {
  padding: '12px 10px',
  textAlign: 'left',
  color: '#94a3b8',
  fontWeight: 600,
  borderBottom:
    '1px solid rgba(148, 163, 184, 0.15)',
  whiteSpace: 'nowrap'
};

const tableCellStyle: React.CSSProperties = {
  padding: '10px',
  color: '#94a3b8',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap'
};