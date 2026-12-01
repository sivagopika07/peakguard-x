export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT DEFAULT 'researcher',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer_profiles (
  customer_id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  address TEXT,
  connection_type TEXT DEFAULT 'Residential Single Phase',
  sanctioned_load_kw REAL DEFAULT 7.0,
  tariff_plan TEXT DEFAULT 'Time of Day (TOD) Smart Tariff',
  base_comfort_tolerance REAL DEFAULT 0.85,
  preferred_shift_window_start TEXT DEFAULT '21:00',
  preferred_shift_window_end TEXT DEFAULT '23:00',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS smart_meter_readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  date_str TEXT NOT NULL,
  hour INTEGER NOT NULL,
  power_kw REAL NOT NULL,
  energy_kwh REAL NOT NULL,
  voltage_v REAL DEFAULT 230.0,
  current_a REAL DEFAULT 0.0,
  appliance_proxy TEXT,
  is_simulated INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE INDEX IF NOT EXISTS idx_readings_cust_time ON smart_meter_readings(customer_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_readings_date ON smart_meter_readings(customer_id, date_str);

CREATE TABLE IF NOT EXISTS preprocessed_readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reading_id INTEGER,
  customer_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  power_kw REAL NOT NULL,
  energy_kwh REAL NOT NULL,
  is_interpolated INTEGER DEFAULT 0,
  is_outlier_clipped INTEGER DEFAULT 0,
  quality_flag TEXT DEFAULT 'VALID',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reading_id) REFERENCES smart_meter_readings(id),
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE TABLE IF NOT EXISTS consumption_forecasts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  forecast_date TEXT NOT NULL,
  target_hour INTEGER NOT NULL,
  predicted_power_kw REAL NOT NULL,
  lower_bound_kw REAL NOT NULL,
  upper_bound_kw REAL NOT NULL,
  confidence_score REAL DEFAULT 0.92,
  model_name TEXT DEFAULT 'Heuristic-Decomposition-v1',
  is_demo_heuristic INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE TABLE IF NOT EXISTS peak_risk_analysis (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  target_date TEXT NOT NULL,
  predicted_peak_time TEXT NOT NULL,
  predicted_peak_kw REAL NOT NULL,
  baseline_kw REAL NOT NULL,
  peak_excess_kw REAL NOT NULL,
  peak_risk_score INTEGER NOT NULL,
  risk_level TEXT NOT NULL,
  grid_capacity_kw REAL DEFAULT 6.0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE TABLE IF NOT EXISTS peak_risk_causes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  risk_analysis_id INTEGER NOT NULL,
  customer_id TEXT NOT NULL,
  factor_name TEXT NOT NULL,
  factor_category TEXT NOT NULL,
  contribution_pct INTEGER NOT NULL,
  impact_kw REAL NOT NULL,
  explanation TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (risk_analysis_id) REFERENCES peak_risk_analysis(id)
);

CREATE TABLE IF NOT EXISTS flexibility_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT UNIQUE NOT NULL,
  peak_tendency TEXT NOT NULL,
  evening_usage_level TEXT NOT NULL,
  flexible_load_pct REAL NOT NULL,
  flexible_load_kw REAL NOT NULL,
  base_load_kw REAL NOT NULL,
  best_shift_window TEXT NOT NULL,
  rebound_sensitivity TEXT NOT NULL,
  usage_stability TEXT NOT NULL,
  comfort_feasibility_level TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE TABLE IF NOT EXISTS shift_simulations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  shift_percentage REAL NOT NULL,
  source_hour INTEGER NOT NULL,
  target_hour INTEGER NOT NULL,
  appliance_category TEXT NOT NULL,
  original_peak_kw REAL NOT NULL,
  new_peak_kw REAL NOT NULL,
  peak_reduction_kw REAL NOT NULL,
  load_transferred_kw REAL NOT NULL,
  rebound_risk_pct INTEGER NOT NULL,
  comfort_impact TEXT NOT NULL,
  feasibility TEXT NOT NULL,
  confidence_pct INTEGER NOT NULL,
  safe_peak_score INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE TABLE IF NOT EXISTS load_transfer_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  simulation_id INTEGER,
  customer_id TEXT NOT NULL,
  source_hour INTEGER NOT NULL,
  target_hour INTEGER NOT NULL,
  transferred_kw REAL NOT NULL,
  destination_baseline_kw REAL NOT NULL,
  destination_new_kw REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rebound_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  simulation_id INTEGER,
  customer_id TEXT NOT NULL,
  target_hour INTEGER NOT NULL,
  rebound_peak_kw REAL NOT NULL,
  safety_threshold_kw REAL NOT NULL,
  is_rebound_detected INTEGER NOT NULL,
  rejection_reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  target_date TEXT NOT NULL,
  peak_time TEXT NOT NULL,
  recommended_action TEXT NOT NULL,
  shift_source_hour INTEGER NOT NULL,
  shift_target_hour INTEGER NOT NULL,
  shift_kw REAL NOT NULL,
  expected_peak_kw REAL NOT NULL,
  expected_reduction_kw REAL NOT NULL,
  rebound_risk_level TEXT NOT NULL,
  comfort_impact_level TEXT NOT NULL,
  confidence_pct INTEGER NOT NULL,
  safe_peak_score INTEGER NOT NULL,
  status TEXT DEFAULT 'PENDING',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id)
);

CREATE TABLE IF NOT EXISTS actual_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  recommendation_id INTEGER,
  event_date TEXT NOT NULL,
  predicted_peak_kw REAL NOT NULL,
  actual_peak_kw REAL NOT NULL,
  actual_peak_time TEXT NOT NULL,
  peak_reduction_achieved_kw REAL NOT NULL,
  prediction_error_kw REAL NOT NULL,
  actual_load_transferred_kw REAL NOT NULL,
  rebound_occurred INTEGER DEFAULT 0,
  status TEXT DEFAULT 'VERIFIED',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id),
  FOREIGN KEY (recommendation_id) REFERENCES recommendations(id)
);

CREATE TABLE IF NOT EXISTS customer_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id TEXT NOT NULL,
  recommendation_id INTEGER,
  rating TEXT NOT NULL,
  outcome_status TEXT NOT NULL,
  comments TEXT,
  profile_updated INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customer_profiles(customer_id),
  FOREIGN KEY (recommendation_id) REFERENCES recommendations(id)
);
`;
