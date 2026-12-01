# Implementation Plan: PeakGuard-X Full-Stack Web Application

PeakGuard-X is an intelligent electricity peak management and research system designed for energy and utility analytics. It uses smart meter data to forecast consumption, detect upcoming peak demand, calculate explainable peak risk scores, isolate flexible load, simulate counterfactual load-shifting interventions, detect rebound peaks, evaluate comfort and feasibility, recommend safe interventions, and learn dynamically from actual post-event meter data and customer feedback.

## User Review Required

> [!IMPORTANT]
> **Academic / Research Transparency**: As specified, all ML forecasting indicators and metrics are explicitly labeled as realistic research demo baselines with a modular architecture ready for Python/FastAPI integration (Random Forest, XGBoost, LSTM/GRU). No simulated data is deceptively presented as real ML predictions.
>
> **Database & Storage**: We utilize Node.js 24's native high-performance persistent `node:sqlite` database. This ensures complete relational schema fidelity (`users`, `smart_meter_readings`, `preprocessed_readings`, `consumption_forecasts`, `peak_risk_analysis`, `peak_risk_causes`, `flexibility_profiles`, `shift_simulations`, `load_transfer_events`, `rebound_events`, `recommendations`, `actual_results`, `customer_feedback`, `customer_profiles`) with zero external native compilation dependencies or complex database server setup, while remaining 100% migratable to PostgreSQL/Supabase.
>
> **Styling**: Built with a bespoke Vanilla CSS design system (avoiding TailwindCSS per workspace guidelines) featuring a dark navy energy-tech aesthetic (`#070b14`, `#0b1329`, `#16223f`), electric cyan accents (`#0ea5e9`, `#38bdf8`), and color-coded risk indicators (Green: Low/Safe, Orange: Medium, Red: High).

---

## System Architecture

```mermaid
graph TD
    SM[Smart Meter Data: CSV Upload / Seeder / Readings API] --> DP[Data Preprocessing: Missing, Duplicates, Outliers]
    DP --> CBA[Consumption Behaviour Analysis: Diurnal & Patterns]
    CBA --> FF[Flexibility Fingerprint: Radar & Bounds]
    FF --> FC[Forecasting Service: Heuristic Demo Engine + Python ML Adapter]
    FC --> PD[Peak Detection: Time, kW, Baseline, Excess]
    PD --> PR[Peak Risk Score: 0-100% Gauge]
    PR --> RE[Risk Causes: AC, Overlap, EV, Historical]
    RE --> FL[Avoidable vs Flexible vs Base Load Isolation]
    FL --> SIM[What-If Simulator: 10%/20%/30% Counterfactuals]
    SIM --> LT[Load Transfer Analysis: kW destination tracking]
    LT --> RD[Rebound Peak Detection: Secondary Peak Guard]
    RD --> CF[Comfort & Feasibility Evaluation]
    CF --> SPS[Safe Peak Score Engine: Multi-Objective Decision]
    SPS --> REC[PeakGuard Safe Recommendation]
    REC --> CA[Customer Action & Acceptance]
    CA --> AR[Actual Smart Meter Results Comparison]
    AR --> FB[Multi-Dimensional Customer Feedback]
    FB --> LRN[Feedback-Driven Profile Update & Learning Loop]
    LRN -.->|Updates Flexibility Profile & Windows| FF
```

---

## Key Modules & Features

### 1. Landing & Authentication Page
- Professional Energy-Tech hero section: "Predict. Explain. Optimize. Learn."
- System architecture diagram & academic research problem statement.
- Key pillars: Peak Detection, Explainable Risk, Rebound Prevention, Customer Comfort, Feedback Loop.
- Quick customer profile switcher & 1-click Demo Entry ("Launch Research Dashboard").

### 2. Main Analytics Dashboard
- Dynamic KPI Metric Cards:
  - Today's Total Consumption (kWh)
  - Predicted Peak Load (kW)
  - Peak Risk Score (88% - HIGH)
  - Flexible Load Identified (kW)
  - Expected Peak Reduction (kW)
- Interactive Charts:
  - 24-Hour Diurnal Load Curve with Confidence Bands
  - Actual vs Predicted Load Comparison
  - Peak Risk by Hour Heat/Bar Distribution
  - Base vs Flexible Shiftable Load Breakdown

### 3. Smart Meter Data & Upload Center
- Relational table view with pagination, search, date range filter, and hour filter.
- Fields: Customer ID, Timestamp, Power (kW), Energy (kWh), Voltage (V), Current (A), Appliance Proxy.
- CSV file uploader with validation, error reporting, and sample CSV download.
- "Import Sample Multi-Customer Dataset" button for instant exploration.

### 4. Data Preprocessing Pipeline
- Quality metrics: Total Records, Missing Values, Duplicate Records, Outliers Detected, Clean Records, Overall Quality Score %.
- One-click preprocessing actions:
  - Impute missing values (linear interpolation / forward fill)
  - Deduplicate timestamps
  - Detect & clamp statistical outliers (IQR / Z-score)
  - Normalize power curves for modeling
- Preprocessing log audit trail and before/after distribution.

### 5. Consumption Behaviour Analysis
- Diurnal time-of-use breakdown: Morning (6AM-12PM), Afternoon (12PM-5PM), Evening (5PM-9PM), Night (9PM-6AM).
- Weekday vs Weekend load patterns.
- Peak usage hour, baseload ratio, load factor metrics.

### 6. Flexibility Fingerprint
- Visual radar / spider-web chart showing:
  - Peak Tendency
  - Evening Usage Intensity
  - Flexible Load Ratio (%)
  - Best Shift Window (e.g., 9:00 PM – 10:30 PM)
  - Rebound Sensitivity
  - Usage Stability
  - Baseline Inelasticity
- Explicit research note: *The fingerprint serves as a decision constraint for load-shifting safety, not merely an isolated clustering exercise.*

### 7. Consumption Forecasting & ML Service Abstraction
- Historical vs 24h/48h ahead forecast chart with upper and lower 95% confidence intervals.
- Evaluation metrics placeholders: MAE, RMSE, MAPE (clearly demarcated as baseline reference metrics).
- Python ML Service Adapter interface:
  - Health check ping to `http://localhost:8000/api/ml/forecast`
  - Fallback to robust deterministic time-series decomposition heuristic engine when external ML is offline
  - Visual status pill: "Adapter Mode: Demo Heuristic (FastAPI Port 8000 Ready)"

### 8. Peak Detection & Risk Scoring
- Automated peak period isolation: Peak Time (e.g. 8:00 PM), Peak Demand (5.4 kW), Base Level (3.5 kW), Peak Excess (+1.9 kW).
- Dedicated 0–100% Risk Gauge (Low: 0–40 Safe Green, Medium: 41–70 Warning Amber, High: 71–100 Critical Red).
- Grid stress probability calculation based on excess load over circuit capacity.

### 9. "Why Did Peak Risk Increase?" Explainability Engine
- Feature contribution waterfall & horizontal bar breakdown:
  - Evening AC/HVAC Surge (e.g. 28%)
  - Appliance Concurrency Overlap (e.g. 22%)
  - EV Charging in Peak Window (e.g. 18%)
  - Culinary / Water Heating Load (e.g. 17%)
  - Historical Behavioural Persistence (e.g. 15%)
- Research disclosure: Statistical decomposition of contributing factors.

### 10. Avoidable / Flexible Load Decomposition
- Clear visual split: Base Inelastic Load (Lighting, Fridge, Essential) vs Flexible Shiftable Load (EV, HVAC Pre-cooling, Laundry, Water Heater).
- Safety principle callout: *"Essential demand must not be shifted blindly."*

### 11. What-If Counterfactual Simulator
- Interactive parameter controls:
  - Shifting % slider (10% to 50%)
  - Source Peak Hour & Target Destination Hour
  - Targeted appliance load category
- Automated scenario presets: Scenario 1 (10%), Scenario 2 (20%), Scenario 3 (30%), plus Custom.
- Calculates: Original Peak, New Peak, Net Reduction, Load Transferred, Rebound Risk, Comfort Impact, Feasibility, Confidence, and Safe Peak Score.
- Interactive load profile overlay (Original vs Simulated).

### 12. Load Transfer & Rebound Peak Detection (Core Feature)
- Quantifies exact load transferred to target hour (e.g., +1.0 kW moved to 9:00 PM).
- Evaluates destination hour against grid safety thresholds.
- Rebound Peak Guard:
  - If destination hour exceeds safety threshold or creates a higher peak:
    `REBOUND PEAK DETECTED` — **Status: Strategy Rejected ❌**
  - If load smoothly absorbs below peak:
    `NO SIGNIFICANT REBOUND PEAK` — **Status: Strategy Safe ✅**

### 13. Comfort, Feasibility, and Safe Peak Score
- Multi-attribute decision formula:
  $$\text{Safe Peak Score} = w_1 \cdot \text{PeakReduction} - w_2 \cdot \text{ReboundRisk} - w_3 \cdot \text{DiscomfortPenalty} - w_4 \cdot \text{Infeasibility}$$
- Demonstrates why aggressive 1.5 kW shift with high rebound and discomfort scores lower than a balanced 0.9 kW shift.

### 14. Recommendation Page & Customer Feedback
- "PeakGuard-X Safe Recommendation" card with Expected Peak (5.4 kW → 4.5 kW), Expected Reduction (0.9 kW), Rebound Risk (LOW), Comfort (LOW), Confidence (91%).
- Action buttons: "Accept Recommendation", "Reject Recommendation", "Simulate Another Option".
- Post-event feedback modal:
  - Recommendation rating: Very useful, Useful, Neutral, Not useful.
  - "What happened today?": Peak reduced successfully, Timing was convenient, Timing was inconvenient, Load shifting was difficult, New peak occurred, Recommendation was not followed, Other.
  - User notes.

### 15. Actual vs Predicted Verification & Feedback-Driven Learning
- Post-event analysis: Actual Peak vs Predicted Peak, Actual Reduction, Prediction Error (MAE), Rebound status verification.
- Dynamic Feedback-Driven Profile Update:
  - When customer reports "Timing was inconvenient", system automatically updates customer's profile:
    - Shifts target window (e.g. from 9:00 PM to 8:30 PM or 10:00 PM).
    - Increases comfort penalty weight.
    - Future recommendations automatically adapt!

### 16. Historical Audit & Admin / Research Analytics
- Chronological table of all past peak events, interventions, and customer feedback.
- Fleet-wide Admin View:
  - Total Customers, Total Smart Meter Readings, Fleet Avg Peak Risk.
  - Intervention Success Rate, Rebound Events Prevented.
  - Academic Model Evaluation Benchmark Table (MAE, RMSE, MAPE, Peak Detection Precision/Recall).
  - Python FastAPI connector configuration & test endpoint.

---

## Proposed Changes

### Backend Structure (`/server`)
- `package.json`: Express, CORS, `node:sqlite`, TypeScript, tsx / ts-node-dev.
- `src/db/schema.sql`: Complete DDL for all 14 requested tables with proper foreign keys and indices:
  - `users`
  - `customer_profiles`
  - `smart_meter_readings`
  - `preprocessed_readings`
  - `consumption_forecasts`
  - `peak_risk_analysis`
  - `peak_risk_causes`
  - `flexibility_profiles`
  - `shift_simulations`
  - `load_transfer_events`
  - `rebound_events`
  - `recommendations`
  - `actual_results`
  - `customer_feedback`
- `src/db/database.ts`: Connection manager using Node 24's `DatabaseSync` (`node:sqlite`).
- `src/db/seeder.ts`: Realistic smart meter datasets for multiple customer archetypes (EV owner, high evening peak family, low-flexibility apartment) with 24-hour profiles, weather proxies, appliance loads, past history, and feedback.
- `src/services/forecastService.ts`: Forecast abstraction with heuristic baseline engine & external Python ML service adapter.
- `src/services/riskService.ts`: Peak risk calculation, explainability factor decomposition, and flexible load separation.
- `src/services/simulationService.ts`: Counterfactual what-if simulation, load transfer accounting, rebound peak detection, comfort score, and Safe Peak Score.
- `src/services/learningService.ts`: Feedback-driven customer profile adaptation engine.
- `src/routes/api.ts`: All 17 required REST API endpoints.
- `src/index.ts`: Express application server setup.

### Frontend Structure (`/client`)
- Vite + React + TypeScript setup.
- Custom Vanilla CSS Design System (`src/styles/design-system.css`, `src/styles/components.css`, `src/styles/dashboard.css`):
  - Energy-tech dark navy theme (`#070b14`, `#0b1329`, `#16223f`)
  - Elevated glassmorphic cards with crisp borders (`rgba(56, 189, 248, 0.1)`)
  - Responsive grid layouts for desktop, tablet, and mobile
  - Color-coded badges and risk indicators (Green/Amber/Red)
- High-fidelity SVG / Canvas / Component-based interactive charts:
  - Area line chart with confidence bounds
  - 24-hour diurnal actual vs predicted chart
  - Flexibility radar/spider chart
  - Factor contribution waterfall chart
  - Before/after simulation load transfer comparison chart
  - Circular peak risk gauge
- Views / Pages:
  1. `LandingPage`: Professional hero, academic overview, tech architecture, customer selector.
  2. `DashboardView`: KPI metrics, diurnal load chart, actual vs predicted, risk breakdown, quick action bar.
  3. `SmartMeterDataView`: Searchable, filterable smart meter table, CSV upload, sample download, instant seeder.
  4. `PreprocessingView`: Quality metrics, missing/duplicate/outlier detectors, interactive one-click cleanup.
  5. `ConsumptionAnalysisView`: Time-of-use diurnal breakdown, weekday vs weekend, peak statistics.
  6. `FlexibilityFingerprintView`: Radar visualization, flexibility metrics, rebound sensitivity, comfort constraints.
  7. `ForecastingView`: 24h forecast, confidence intervals, ML model evaluation benchmarks, Python service bridge status.
  8. `PeakRiskView`: Peak detection, 0-100% Risk Gauge, explainable "Why Did Risk Increase?" factor decomposition.
  9. `AvoidableLoadView`: Base vs flexible load isolation with research rationale.
  10. `SimulatorView`: Interactive What-If counterfactual simulator, preset scenarios, rebound detection, Safe Peak Score.
  11. `RecommendationView`: Top safe intervention, accept/reject, action triggers.
  12. `FeedbackView`: Multi-dimensional feedback modal & history.
  13. `ActualResultsView`: Post-event smart meter comparison, prediction error, rebound verification.
  14. `HistoryView`: Complete audit log of past peak interventions and outcomes.
  15. `AdminResearchView`: Fleet-wide metrics, ML model benchmark table, API health, Python service settings.

---

## Verification Plan

### Automated / Backend API Tests
- Test database initialization and schema creation.
- Test database seeding with multi-customer smart meter data.
- Test all REST endpoints via curl / fetch scripts:
  - Smart meter query & CSV upload
  - Data preprocessing execution
  - Consumption analysis calculation
  - Forecast generation
  - Peak risk & causes breakdown
  - What-if simulation with rebound detection (both safe scenario and rejected rebound scenario)
  - Safe recommendation generation
  - Customer feedback submission and verification of customer profile learning update
  - Actual vs predicted comparison
- Test client Vite build (`npm run build`) to ensure zero TypeScript or bundling errors.

### Interactive Verification
- Use `browser_subagent` to navigate through:
  1. Landing page & architecture review.
  2. Main Dashboard with live data.
  3. Smart Meter Data view and filter interaction.
  4. Preprocessing execution.
  5. Flexibility Fingerprint radar chart.
  6. What-if Simulator: testing a safe shift (approved) vs aggressive shift (triggering Rebound Peak Detected - Strategy Rejected).
  7. Accepting a recommendation.
  8. Submitting customer feedback ("Timing was inconvenient") and observing the learning update modify the customer's profile.
  9. Verifying responsive layout across desktop and mobile viewports.
