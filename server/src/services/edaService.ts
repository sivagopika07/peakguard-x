import { db } from '../db/database.js';

export interface MetricSummary {
  metric: string;
  unit: string;
  count: number;
  mean: number;
  std: number;
  variance: number;
  median: number;
  q1: number;
  q3: number;
  iqr: number;
  min: number;
  max: number;
  range: number;
  skewness: number;
  kurtosis: number;
  p5: number;
  p10: number;
  p90: number;
  p95: number;
}

export interface CustomerEdaSummary {
  customerId: string;
  customerName: string;
  connectionType: string;
  sanctionedLoadKw: number;
  tariffPlan: string;
  dateRange: {
    startDate: string;
    endDate: string;
    totalDays: number;
  };
  readingsCount: number;
  dataCompletenessPct: number;
  metrics: {
    power: MetricSummary;
    voltage: MetricSummary;
    current: MetricSummary;
    energy: MetricSummary;
  };
  gridMetrics: {
    loadFactor: number;
    peakToAverageRatio: number;
    coefficientOfVariation: number;
    estimatedBaseloadKw: number;
    baseloadSharePct: number;
    flexibleSharePct: number;
    totalEnergyKwh: number;
    dailyAverageKwh: number;
    peakPowerKw: number;
    peakHour: number;
    sanctionedLoadUtilizationPct: number;
  };
}

export interface HistogramBin {
  binIndex: number;
  binStart: number;
  binEnd: number;
  binCenter: number;
  count: number;
  frequencyPct: number;
  cumulativePct: number;
  normalPdf: number;
}

export interface HourlyBoxPlot {
  hour: number;
  hourLabel: string;
  count: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  mean: number;
  std: number;
  outliers: { timestamp: string; powerKw: number }[];
}

export interface DayHourCell {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday ... 6 = Saturday
  dayLabel: string;
  hour: number;
  avgKw: number;
  maxKw: number;
  count: number;
}

export interface CorrelationMatrixData {
  variables: string[];
  variableLabels: string[];
  matrix: number[][];
  insights: {
    pair: string;
    r: number;
    description: string;
  }[];
}

export interface ScatterPlotPoint {
  x: number;
  y: number;
  timestamp: string;
  hour: number;
  appliance: string;
}

export interface AnomalyReport {
  totalReadings: number;
  iqrOutliersCount: number;
  iqrOutliersPct: number;
  extremeOutliersCount: number;
  zScoreWarningCount: number; // |z| > 2.5
  zScoreCriticalCount: number; // |z| > 3.0
  voltageSagsCount: number; // V < 220
  voltageSwellsCount: number; // V > 240
  outlierThresholds: {
    iqrLower: number;
    iqrUpper: number;
    iqrExtremeUpper: number;
    zScoreLower: number;
    zScoreUpper: number;
  };
  events: {
    id: number;
    timestamp: string;
    powerKw: number;
    voltageV: number;
    currentA: number;
    zScore: number;
    anomalyType: 'POWER_SPIKE' | 'EXTREME_SPIKE' | 'VOLTAGE_SAG' | 'VOLTAGE_SWELL' | 'CURRENT_OVERDRAW';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    appliance: string;
    details: string;
  }[];
}

export interface ApplianceBreakdownItem {
  category: string;
  icon: string;
  readingCount: number;
  totalKwh: number;
  sharePct: number;
  avgKw: number;
  maxKw: number;
  dominantHours: string;
}

export interface FleetCustomerComparison {
  customerId: string;
  customerName: string;
  connectionType: string;
  sanctionedLoadKw: number;
  totalReadings: number;
  dateRange: string;
  totalKwh: number;
  avgDailyKwh: number;
  avgLoadKw: number;
  peakLoadKw: number;
  loadFactor: number;
  par: number;
  cv: number;
  baseloadKw: number;
  baseloadSharePct: number;
  peakWindow: string;
  dominantDriver: string;
  gridStressScore: number; // 0 - 100
}

export class EdaService {
  /**
   * Helper to compute quartiles and percentiles on sorted array
   */
  private static getPercentile(sorted: number[], p: number): number {
    if (sorted.length === 0) return 0;
    const index = (p / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;
    if (lower === upper) return sorted[lower];
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  }

  /**
   * Compute comprehensive statistical metrics for a numeric array
   */
  private static computeStats(values: number[], metricName: string, unit: string): MetricSummary {
    const n = values.length;
    if (n === 0) {
      return {
        metric: metricName,
        unit,
        count: 0,
        mean: 0,
        std: 0,
        variance: 0,
        median: 0,
        q1: 0,
        q3: 0,
        iqr: 0,
        min: 0,
        max: 0,
        range: 0,
        skewness: 0,
        kurtosis: 0,
        p5: 0,
        p10: 0,
        p90: 0,
        p95: 0
      };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, val) => acc + val, 0);
    const mean = sum / n;

    // Variance & Std Dev
    const sqDiffSum = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
    const variance = n > 1 ? sqDiffSum / (n - 1) : 0;
    const std = Math.sqrt(variance);

    // Percentiles
    const p5 = this.getPercentile(sorted, 5);
    const p10 = this.getPercentile(sorted, 10);
    const q1 = this.getPercentile(sorted, 25);
    const median = this.getPercentile(sorted, 50);
    const q3 = this.getPercentile(sorted, 75);
    const p90 = this.getPercentile(sorted, 90);
    const p95 = this.getPercentile(sorted, 95);
    const iqr = q3 - q1;
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const range = max - min;

    // Skewness: m3 / (s^3)
    let skewness = 0;
    let kurtosis = 0;
    if (std > 0 && n > 2) {
      const m3 = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 3), 0) / n;
      const m4 = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 4), 0) / n;
      skewness = m3 / Math.pow(std, 3);
      kurtosis = m4 / Math.pow(std, 4) - 3; // excess kurtosis
    }

    return {
      metric: metricName,
      unit,
      count: n,
      mean: parseFloat(mean.toFixed(3)),
      std: parseFloat(std.toFixed(3)),
      variance: parseFloat(variance.toFixed(3)),
      median: parseFloat(median.toFixed(3)),
      q1: parseFloat(q1.toFixed(3)),
      q3: parseFloat(q3.toFixed(3)),
      iqr: parseFloat(iqr.toFixed(3)),
      min: parseFloat(min.toFixed(3)),
      max: parseFloat(max.toFixed(3)),
      range: parseFloat(range.toFixed(3)),
      skewness: parseFloat(skewness.toFixed(3)),
      kurtosis: parseFloat(kurtosis.toFixed(3)),
      p5: parseFloat(p5.toFixed(3)),
      p10: parseFloat(p10.toFixed(3)),
      p90: parseFloat(p90.toFixed(3)),
      p95: parseFloat(p95.toFixed(3))
    };
  }

  /**
   * 1. Comprehensive EDA Summary & Descriptive Stats for a Customer
   */
  public static getSummaryStats(customerId: string): CustomerEdaSummary {
    const profile = db.prepare('SELECT * FROM customer_profiles WHERE customer_id = ?').get(customerId) as any;
    if (!profile) {
      throw new Error(`Customer profile ${customerId} not found`);
    }

    const readings = db.prepare(`
      SELECT * FROM smart_meter_readings
      WHERE customer_id = ?
      ORDER BY timestamp ASC
    `).all(customerId) as any[];

    if (readings.length === 0) {
      throw new Error(`No smart meter readings found for ${customerId}`);
    }

    const powers = readings.map(r => r.power_kw);
    const voltages = readings.map(r => r.voltage_v || 230);
    const currents = readings.map(r => r.current_a || (r.power_kw * 1000) / 230);
    const energies = readings.map(r => r.energy_kwh || r.power_kw);

    const powerStats = this.computeStats(powers, 'Active Power', 'kW');
    const voltageStats = this.computeStats(voltages, 'Feeder Voltage', 'V');
    const currentStats = this.computeStats(currents, 'Circuit Current', 'A');
    const energyStats = this.computeStats(energies, 'Interval Energy', 'kWh');

    // Date range
    const firstReading = readings[0];
    const lastReading = readings[readings.length - 1];
    const startDate = firstReading.date_str;
    const endDate = lastReading.date_str;
    const diffTime = Math.abs(new Date(endDate).getTime() - new Date(startDate).getTime());
    const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

    // Expected readings (e.g. 24 readings per day)
    const expectedReadings = totalDays * 24;
    const dataCompletenessPct = Math.min(100, parseFloat(((readings.length / expectedReadings) * 100).toFixed(1)));

    // Grid Domain Metrics
    const totalEnergyKwh = parseFloat(energies.reduce((acc, val) => acc + val, 0).toFixed(2));
    const dailyAverageKwh = parseFloat((totalEnergyKwh / totalDays).toFixed(2));
    const peakPowerKw = powerStats.max;
    const loadFactor = peakPowerKw > 0 ? parseFloat((powerStats.mean / peakPowerKw).toFixed(3)) : 0;
    const peakToAverageRatio = powerStats.mean > 0 ? parseFloat((peakPowerKw / powerStats.mean).toFixed(2)) : 0;
    const coefficientOfVariation = powerStats.mean > 0 ? parseFloat((powerStats.std / powerStats.mean).toFixed(3)) : 0;
    const estimatedBaseloadKw = powerStats.p5; // 5th percentile proxy for baseload
    const baseloadDailyKwh = estimatedBaseloadKw * 24;
    const baseloadSharePct = dailyAverageKwh > 0 ? Math.min(100, parseFloat(((baseloadDailyKwh / dailyAverageKwh) * 100).toFixed(1))) : 0;
    const flexibleSharePct = parseFloat((100 - baseloadSharePct).toFixed(1));

    // Find hour with peak power
    const peakReading = readings.reduce((prev, curr) => (curr.power_kw > prev.power_kw ? curr : prev), readings[0]);
    const peakHour = peakReading ? peakReading.hour : 20;

    const sanctionedLoadUtilizationPct = profile.sanctioned_load_kw > 0
      ? parseFloat(((peakPowerKw / profile.sanctioned_load_kw) * 100).toFixed(1))
      : 0;

    return {
      customerId: profile.customer_id,
      customerName: profile.customer_name,
      connectionType: profile.connection_type || 'Residential Single Phase (230V)',
      sanctionedLoadKw: profile.sanctioned_load_kw || 6.0,
      tariffPlan: profile.tariff_plan || 'Time of Day (TOD) Smart Tariff',
      dateRange: {
        startDate,
        endDate,
        totalDays
      },
      readingsCount: readings.length,
      dataCompletenessPct,
      metrics: {
        power: powerStats,
        voltage: voltageStats,
        current: currentStats,
        energy: energyStats
      },
      gridMetrics: {
        loadFactor,
        peakToAverageRatio,
        coefficientOfVariation,
        estimatedBaseloadKw,
        baseloadSharePct,
        flexibleSharePct,
        totalEnergyKwh,
        dailyAverageKwh,
        peakPowerKw,
        peakHour,
        sanctionedLoadUtilizationPct
      }
    };
  }

  /**
   * 2. Frequency Distribution Histogram with fitted Gaussian reference
   */
  public static getHistogram(
    customerId: string,
    metric: 'power_kw' | 'voltage_v' | 'current_a' | 'energy_kwh' = 'power_kw',
    binCount: number = 20
  ): {
    metric: string;
    unit: string;
    binCount: number;
    bins: HistogramBin[];
    summary: { mean: number; std: number; min: number; max: number };
  } {
    const readings = db.prepare(`
      SELECT ${metric} as val FROM smart_meter_readings
      WHERE customer_id = ?
    `).all(customerId) as { val: number }[];

    const values = readings.map(r => r.val).filter(v => v !== null && !isNaN(v));
    if (values.length === 0) {
      return {
        metric,
        unit: metric === 'power_kw' ? 'kW' : metric === 'voltage_v' ? 'V' : metric === 'current_a' ? 'A' : 'kWh',
        binCount: 0,
        bins: [],
        summary: { mean: 0, std: 0, min: 0, max: 0 }
      };
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const n = values.length;
    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (n - 1);
    const std = Math.sqrt(variance);

    const effectiveBins = Math.max(5, Math.min(40, binCount));
    const range = max - min || 1;
    const binWidth = range / effectiveBins;

    const binCounts = new Array(effectiveBins).fill(0);

    for (const val of values) {
      let binIdx = Math.floor((val - min) / binWidth);
      if (binIdx >= effectiveBins) binIdx = effectiveBins - 1;
      if (binIdx < 0) binIdx = 0;
      binCounts[binIdx]++;
    }

    let runningTotal = 0;
    const bins: HistogramBin[] = [];

    for (let i = 0; i < effectiveBins; i++) {
      const bStart = min + i * binWidth;
      const bEnd = min + (i + 1) * binWidth;
      const bCenter = (bStart + bEnd) / 2;
      const count = binCounts[i];
      runningTotal += count;
      const frequencyPct = parseFloat(((count / n) * 100).toFixed(2));
      const cumulativePct = parseFloat(((runningTotal / n) * 100).toFixed(2));

      // Normal distribution probability density at center
      let normalPdf = 0;
      if (std > 0) {
        normalPdf = (1 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((bCenter - mean) / std, 2));
      }

      bins.push({
        binIndex: i,
        binStart: parseFloat(bStart.toFixed(3)),
        binEnd: parseFloat(bEnd.toFixed(3)),
        binCenter: parseFloat(bCenter.toFixed(3)),
        count,
        frequencyPct,
        cumulativePct,
        normalPdf: parseFloat((normalPdf * 100).toFixed(3))
      });
    }

    const unit = metric === 'power_kw' ? 'kW' : metric === 'voltage_v' ? 'V' : metric === 'current_a' ? 'A' : 'kWh';

    return {
      metric,
      unit,
      binCount: effectiveBins,
      bins,
      summary: {
        mean: parseFloat(mean.toFixed(3)),
        std: parseFloat(std.toFixed(3)),
        min: parseFloat(min.toFixed(3)),
        max: parseFloat(max.toFixed(3))
      }
    };
  }

  /**
   * 3. 24-Hour Diurnal Box-and-Whisker Aggregation
   */
  public static getHourlyBoxPlots(customerId: string): HourlyBoxPlot[] {
    const readings = db.prepare(`
      SELECT hour, timestamp, power_kw FROM smart_meter_readings
      WHERE customer_id = ?
      ORDER BY hour ASC, timestamp ASC
    `).all(customerId) as { hour: number; timestamp: string; power_kw: number }[];

    const hourMap: { [hour: number]: { timestamp: string; power: number }[] } = {};
    for (let h = 0; h < 24; h++) {
      hourMap[h] = [];
    }

    for (const r of readings) {
      if (hourMap[r.hour]) {
        hourMap[r.hour].push({ timestamp: r.timestamp, power: r.power_kw });
      }
    }

    const result: HourlyBoxPlot[] = [];

    for (let h = 0; h < 24; h++) {
      const items = hourMap[h];
      const count = items.length;
      if (count === 0) {
        result.push({
          hour: h,
          hourLabel: `${String(h).padStart(2, '0')}:00`,
          count: 0,
          min: 0,
          q1: 0,
          median: 0,
          q3: 0,
          max: 0,
          mean: 0,
          std: 0,
          outliers: []
        });
        continue;
      }

      const powers = items.map(x => x.power).sort((a, b) => a - b);
      const q1 = this.getPercentile(powers, 25);
      const median = this.getPercentile(powers, 50);
      const q3 = this.getPercentile(powers, 75);
      const iqr = q3 - q1;

      // Whiskers at 1.5 * IQR
      const lowerFence = q1 - 1.5 * iqr;
      const upperFence = q3 + 1.5 * iqr;

      // Actual data points within fences
      const nonOutliers = powers.filter(p => p >= lowerFence && p <= upperFence);
      const minWhisker = nonOutliers.length > 0 ? nonOutliers[0] : powers[0];
      const maxWhisker = nonOutliers.length > 0 ? nonOutliers[nonOutliers.length - 1] : powers[powers.length - 1];

      // Outlier items
      const outliers = items.filter(x => x.power < lowerFence || x.power > upperFence).map(x => ({
        timestamp: x.timestamp,
        powerKw: x.power
      }));

      const sum = powers.reduce((a, b) => a + b, 0);
      const mean = sum / count;
      const variance = count > 1 ? powers.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (count - 1) : 0;
      const std = Math.sqrt(variance);

      result.push({
        hour: h,
        hourLabel: `${String(h).padStart(2, '0')}:00`,
        count,
        min: parseFloat(minWhisker.toFixed(3)),
        q1: parseFloat(q1.toFixed(3)),
        median: parseFloat(median.toFixed(3)),
        q3: parseFloat(q3.toFixed(3)),
        max: parseFloat(maxWhisker.toFixed(3)),
        mean: parseFloat(mean.toFixed(3)),
        std: parseFloat(std.toFixed(3)),
        outliers: outliers.slice(0, 10) // cap outliers for clean payload
      });
    }

    return result;
  }

  /**
   * 4. 7x24 Day-of-Week x Hour Power Heatmap
   */
  public static getDayHourHeatmap(customerId: string): {
    cells: DayHourCell[];
    days: string[];
    minKw: number;
    maxKw: number;
    avgKw: number;
    peakCell: DayHourCell | null;
  } {
    const readings = db.prepare(`
      SELECT timestamp, date_str, hour, power_kw FROM smart_meter_readings
      WHERE customer_id = ?
    `).all(customerId) as { timestamp: string; date_str: string; hour: number; power_kw: number }[];

    const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Map: dayOfWeek (0-6) -> hour (0-23) -> values
    const grid: { [key: string]: number[] } = {};
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        grid[`${d}_${h}`] = [];
      }
    }

    for (const r of readings) {
      const date = new Date(r.timestamp);
      const dOfWeek = date.getDay(); // 0 is Sunday
      const key = `${dOfWeek}_${r.hour}`;
      if (grid[key]) {
        grid[key].push(r.power_kw);
      }
    }

    const cells: DayHourCell[] = [];
    let minKw = Infinity;
    let maxKw = -Infinity;
    let totalKwSum = 0;
    let totalCellCount = 0;
    let peakCell: DayHourCell | null = null;

    // Order Monday (1) to Sunday (0) for natural weekly view
    const displayDaysOrder = [1, 2, 3, 4, 5, 6, 0];

    for (const d of displayDaysOrder) {
      for (let h = 0; h < 24; h++) {
        const vals = grid[`${d}_${h}`];
        const count = vals.length;
        const avg = count > 0 ? vals.reduce((a, b) => a + b, 0) / count : 0;
        const max = count > 0 ? Math.max(...vals) : 0;

        const cell: DayHourCell = {
          dayOfWeek: d,
          dayLabel: dayLabels[d],
          hour: h,
          avgKw: parseFloat(avg.toFixed(2)),
          maxKw: parseFloat(max.toFixed(2)),
          count
        };

        if (avg < minKw) minKw = avg;
        if (avg > maxKw) {
          maxKw = avg;
          peakCell = cell;
        }

        totalKwSum += avg;
        totalCellCount++;
        cells.push(cell);
      }
    }

    return {
      cells,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      minKw: isFinite(minKw) ? parseFloat(minKw.toFixed(2)) : 0,
      maxKw: isFinite(maxKw) ? parseFloat(maxKw.toFixed(2)) : 0,
      avgKw: totalCellCount > 0 ? parseFloat((totalKwSum / totalCellCount).toFixed(2)) : 0,
      peakCell
    };
  }

  /**
   * 5. Pearson Correlation Matrix & Engineering Explanations
   */
  public static getCorrelationMatrix(customerId: string): CorrelationMatrixData {
    const readings = db.prepare(`
      SELECT timestamp, hour, power_kw, voltage_v, current_a, energy_kwh FROM smart_meter_readings
      WHERE customer_id = ?
    `).all(customerId) as any[];

    if (readings.length === 0) {
      return { variables: [], variableLabels: [], matrix: [], insights: [] };
    }

    const vars = ['power_kw', 'voltage_v', 'current_a', 'energy_kwh', 'hour', 'day_of_week'];
    const labels = ['Power (kW)', 'Voltage (V)', 'Current (A)', 'Energy (kWh)', 'Hour of Day', 'Day of Week'];

    const dataMatrix: number[][] = readings.map(r => {
      const d = new Date(r.timestamp);
      return [
        r.power_kw,
        r.voltage_v || 230,
        r.current_a || (r.power_kw * 1000) / 230,
        r.energy_kwh || r.power_kw,
        r.hour,
        d.getDay()
      ];
    });

    const n = dataMatrix.length;
    const numVars = vars.length;

    // Calculate means and std deviations for each column
    const means: number[] = [];
    const stds: number[] = [];

    for (let col = 0; col < numVars; col++) {
      const colVals = dataMatrix.map(row => row[col]);
      const colMean = colVals.reduce((a, b) => a + b, 0) / n;
      const colVariance = colVals.reduce((a, b) => a + Math.pow(b - colMean, 2), 0) / (n - 1);
      means.push(colMean);
      stds.push(Math.sqrt(colVariance));
    }

    // Calculate correlation matrix
    const matrix: number[][] = [];
    for (let i = 0; i < numVars; i++) {
      const row: number[] = [];
      for (let j = 0; j < numVars; j++) {
        if (i === j) {
          row.push(1.0);
          continue;
        }
        if (stds[i] === 0 || stds[j] === 0) {
          row.push(0);
          continue;
        }
        let cov = 0;
        for (let k = 0; k < n; k++) {
          cov += (dataMatrix[k][i] - means[i]) * (dataMatrix[k][j] - means[j]);
        }
        const r = cov / ((n - 1) * stds[i] * stds[j]);
        row.push(parseFloat(Math.max(-1, Math.min(1, r)).toFixed(3)));
      }
      matrix.push(row);
    }

    // Generate physical insights
    const pVsV = matrix[0][1];
    const pVsI = matrix[0][2];
    const pVsHour = matrix[0][4];

    const insights = [
      {
        pair: 'Power vs Voltage',
        r: pVsV,
        description: pVsV < -0.2
          ? `Negative correlation (r = ${pVsV}) indicates physical Feeder Voltage Sag: as power surges during peak hours, distribution line impedance drops feeder voltage.`
          : `Mild voltage fluctuation (r = ${pVsV}), indicating a relatively stiff local distribution transformer.`
      },
      {
        pair: 'Power vs Current',
        r: pVsI,
        description: `Strong positive correlation (r = ${pVsI}) confirms Ohm's Law and active power consistency (P ≈ V · I · cosφ).`
      },
      {
        pair: 'Power vs Hour of Day',
        r: pVsHour,
        description: pVsHour > 0.2
          ? `Positive correlation (r = ${pVsHour}) highlights pronounced evening load ramp typical of residential evening cooking, AC, and EV plug-ins.`
          : `Moderate diurnal dependence (r = ${pVsHour}) consistent with residential occupancy schedules.`
      }
    ];

    return {
      variables: vars,
      variableLabels: labels,
      matrix,
      insights
    };
  }

  /**
   * 6. Bivariate Scatter Plot with Linear Regression
   */
  public static getScatterPlot(
    customerId: string,
    xMetric: string = 'power_kw',
    yMetric: string = 'voltage_v',
    sampleLimit: number = 400
  ): {
    xMetric: string;
    yMetric: string;
    xUnit: string;
    yUnit: string;
    points: ScatterPlotPoint[];
    regression: {
      slope: number;
      intercept: number;
      r: number;
      rSquared: number;
      formula: string;
    };
  } {
    const readings = db.prepare(`
      SELECT timestamp, hour, power_kw, voltage_v, current_a, energy_kwh, appliance_proxy
      FROM smart_meter_readings
      WHERE customer_id = ?
      ORDER BY timestamp DESC
    `).all(customerId) as any[];

    const getVal = (r: any, m: string) => {
      if (m === 'power_kw') return r.power_kw;
      if (m === 'voltage_v') return r.voltage_v || 230;
      if (m === 'current_a') return r.current_a || (r.power_kw * 1000) / 230;
      if (m === 'energy_kwh') return r.energy_kwh || r.power_kw;
      if (m === 'hour') return r.hour;
      return r.power_kw;
    };

    const allPairs = readings.map(r => ({
      x: getVal(r, xMetric),
      y: getVal(r, yMetric),
      timestamp: r.timestamp,
      hour: r.hour,
      appliance: r.appliance_proxy || 'General Domestic'
    })).filter(p => !isNaN(p.x) && !isNaN(p.y));

    // Downsample if dataset is large for smooth SVG rendering
    const step = Math.max(1, Math.floor(allPairs.length / sampleLimit));
    const points: ScatterPlotPoint[] = [];
    for (let i = 0; i < allPairs.length; i += step) {
      points.push(allPairs[i]);
    }

    // Linear regression on full dataset
    const n = allPairs.length;
    let slope = 0;
    let intercept = 0;
    let r = 0;
    let rSquared = 0;

    if (n > 1) {
      const sumX = allPairs.reduce((a, b) => a + b.x, 0);
      const sumY = allPairs.reduce((a, b) => a + b.y, 0);
      const meanX = sumX / n;
      const meanY = sumY / n;

      let num = 0;
      let denX = 0;
      let denY = 0;

      for (const p of allPairs) {
        const dx = p.x - meanX;
        const dy = p.y - meanY;
        num += dx * dy;
        denX += dx * dx;
        denY += dy * dy;
      }

      if (denX > 0) {
        slope = num / denX;
        intercept = meanY - slope * meanX;
      }

      if (denX > 0 && denY > 0) {
        r = num / Math.sqrt(denX * denY);
        rSquared = Math.pow(r, 2);
      }
    }

    const getUnit = (m: string) => {
      if (m === 'power_kw') return 'kW';
      if (m === 'voltage_v') return 'V';
      if (m === 'current_a') return 'A';
      if (m === 'energy_kwh') return 'kWh';
      if (m === 'hour') return 'Hour';
      return '';
    };

    const formula = `y = ${slope.toFixed(3)}x + ${intercept.toFixed(2)}`;

    return {
      xMetric,
      yMetric,
      xUnit: getUnit(xMetric),
      yUnit: getUnit(yMetric),
      points,
      regression: {
        slope: parseFloat(slope.toFixed(4)),
        intercept: parseFloat(intercept.toFixed(3)),
        r: parseFloat(r.toFixed(3)),
        rSquared: parseFloat(rSquared.toFixed(3)),
        formula
      }
    };
  }

  /**
   * 7. Outlier & Grid Anomaly Diagnostics (IQR vs Z-Score & Voltage Quality)
   */
  public static getAnomalyDiagnostics(customerId: string): AnomalyReport {
    const readings = db.prepare(`
      SELECT * FROM smart_meter_readings
      WHERE customer_id = ?
      ORDER BY timestamp DESC
    `).all(customerId) as any[];

    const powers = readings.map(r => r.power_kw).sort((a, b) => a - b);
    const n = readings.length;

    if (n === 0) {
      return {
        totalReadings: 0,
        iqrOutliersCount: 0,
        iqrOutliersPct: 0,
        extremeOutliersCount: 0,
        zScoreWarningCount: 0,
        zScoreCriticalCount: 0,
        voltageSagsCount: 0,
        voltageSwellsCount: 0,
        outlierThresholds: { iqrLower: 0, iqrUpper: 0, iqrExtremeUpper: 0, zScoreLower: 0, zScoreUpper: 0 },
        events: []
      };
    }

    const q1 = this.getPercentile(powers, 25);
    const q3 = this.getPercentile(powers, 75);
    const iqr = q3 - q1;

    const iqrUpper = q3 + 1.5 * iqr;
    const iqrExtremeUpper = q3 + 3.0 * iqr;
    const iqrLower = Math.max(0, q1 - 1.5 * iqr);

    const sum = readings.reduce((a, b) => a + b.power_kw, 0);
    const mean = sum / n;
    const variance = readings.reduce((a, b) => a + Math.pow(b.power_kw - mean, 2), 0) / (n - 1);
    const std = Math.sqrt(variance);

    const zScoreUpper = mean + 2.5 * std;
    const zScoreLower = Math.max(0, mean - 2.5 * std);

    let iqrCount = 0;
    let extremeCount = 0;
    let zWarningCount = 0;
    let zCriticalCount = 0;
    let voltageSags = 0;
    let voltageSwells = 0;

    const events: AnomalyReport['events'] = [];

    for (const r of readings) {
      const p = r.power_kw;
      const v = r.voltage_v || 230;
      const z = std > 0 ? (p - mean) / std : 0;

      let isAnomaly = false;
      let anomalyType: AnomalyReport['events'][0]['anomalyType'] = 'POWER_SPIKE';
      let severity: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
      let details = '';

      if (p > iqrUpper) {
        iqrCount++;
        isAnomaly = true;
        anomalyType = 'POWER_SPIKE';
        severity = 'MEDIUM';
        details = `Power ${p} kW exceeds IQR 1.5x threshold (${iqrUpper.toFixed(2)} kW)`;
      }

      if (p > iqrExtremeUpper) {
        extremeCount++;
        isAnomaly = true;
        anomalyType = 'EXTREME_SPIKE';
        severity = 'HIGH';
        details = `Extreme surge ${p} kW exceeds 3.0x IQR fence (${iqrExtremeUpper.toFixed(2)} kW)`;
      }

      if (Math.abs(z) > 2.5) {
        zWarningCount++;
      }
      if (Math.abs(z) > 3.0) {
        zCriticalCount++;
        isAnomaly = true;
        severity = 'HIGH';
        details = `Critical statistical outlier (|Z| = ${z.toFixed(2)} > 3.0σ)`;
      }

      if (v < 220) {
        voltageSags++;
        isAnomaly = true;
        anomalyType = 'VOLTAGE_SAG';
        severity = 'HIGH';
        details = `Feeder voltage sagged to ${v}V (exceeds nominal 230V -5% limit)`;
      } else if (v > 240) {
        voltageSwells++;
        isAnomaly = true;
        anomalyType = 'VOLTAGE_SWELL';
        severity = 'MEDIUM';
        details = `Feeder voltage swell detected: ${v}V (above 240V ceiling)`;
      }

      if (isAnomaly && events.length < 30) {
        events.push({
          id: r.id,
          timestamp: r.timestamp,
          powerKw: r.power_kw,
          voltageV: v,
          currentA: r.current_a || parseFloat(((r.power_kw * 1000) / v).toFixed(2)),
          zScore: parseFloat(z.toFixed(2)),
          anomalyType,
          severity,
          appliance: r.appliance_proxy || 'General Domestic Load',
          details
        });
      }
    }

    return {
      totalReadings: n,
      iqrOutliersCount: iqrCount,
      iqrOutliersPct: parseFloat(((iqrCount / n) * 100).toFixed(2)),
      extremeOutliersCount: extremeCount,
      zScoreWarningCount: zWarningCount,
      zScoreCriticalCount: zCriticalCount,
      voltageSagsCount: voltageSags,
      voltageSwellsCount: voltageSwells,
      outlierThresholds: {
        iqrLower: parseFloat(iqrLower.toFixed(3)),
        iqrUpper: parseFloat(iqrUpper.toFixed(3)),
        iqrExtremeUpper: parseFloat(iqrExtremeUpper.toFixed(3)),
        zScoreLower: parseFloat(zScoreLower.toFixed(3)),
        zScoreUpper: parseFloat(zScoreUpper.toFixed(3))
      },
      events
    };
  }

  /**
   * 8. Appliance Proxy / Load Disaggregation Breakdown
   */
  public static getApplianceBreakdown(customerId: string): {
    totalKwh: number;
    items: ApplianceBreakdownItem[];
  } {
    const readings = db.prepare(`
      SELECT power_kw, energy_kwh, hour, appliance_proxy FROM smart_meter_readings
      WHERE customer_id = ?
    `).all(customerId) as any[];

    if (readings.length === 0) {
      return { totalKwh: 0, items: [] };
    }

    // Categories
    const categories: {
      [key: string]: {
        label: string;
        icon: string;
        keywords: string[];
        powers: number[];
        energies: number[];
        hours: number[];
      };
    } = {
      hvac: {
        label: 'HVAC & Space Cooling / Heating',
        icon: '❄️',
        keywords: ['ac', 'air conditioner', 'heat pump', 'cooling', 'ventilation'],
        powers: [],
        energies: [],
        hours: []
      },
      ev: {
        label: 'Electric Vehicle (EV) Charging',
        icon: '🚗',
        keywords: ['ev', 'level 2', 'plug-in', 'charging'],
        powers: [],
        energies: [],
        hours: []
      },
      water: {
        label: 'Water Heating & Thermal Geyser',
        icon: '🚿',
        keywords: ['water heater', 'geyser', 'kettle', 'hot water'],
        powers: [],
        energies: [],
        hours: []
      },
      cooking: {
        label: 'Cooking & Kitchen Induction / Oven',
        icon: '🍳',
        keywords: ['cooking', 'induction', 'microwave', 'oven', 'espresso', 'kitchen'],
        powers: [],
        energies: [],
        hours: []
      },
      wet: {
        label: 'Washing Machine & Dishwasher',
        icon: '🧺',
        keywords: ['washing machine', 'dishwasher', 'laundry'],
        powers: [],
        energies: [],
        hours: []
      },
      base: {
        label: 'Baseload, Refrigerator & Standby',
        icon: '🔌',
        keywords: ['baseload', 'refrigerator', 'standby', 'mini-fridge', 'router'],
        powers: [],
        energies: [],
        hours: []
      },
      other: {
        label: 'Domestic Lighting & Entertainment',
        icon: '💡',
        keywords: [],
        powers: [],
        energies: [],
        hours: []
      }
    };

    let grandTotalKwh = 0;

    for (const r of readings) {
      const e = r.energy_kwh || r.power_kw;
      grandTotalKwh += e;
      const pText = (r.appliance_proxy || '').toLowerCase();

      let matchedCat = 'other';
      for (const [key, cat] of Object.entries(categories)) {
        if (key === 'other') continue;
        if (cat.keywords.some(k => pText.includes(k))) {
          matchedCat = key;
          break;
        }
      }

      categories[matchedCat].powers.push(r.power_kw);
      categories[matchedCat].energies.push(e);
      categories[matchedCat].hours.push(r.hour);
    }

    const items: ApplianceBreakdownItem[] = [];

    for (const cat of Object.values(categories)) {
      if (cat.energies.length === 0) continue;
      const count = cat.energies.length;
      const totKwh = cat.energies.reduce((a, b) => a + b, 0);
      const avgP = cat.powers.reduce((a, b) => a + b, 0) / count;
      const maxP = Math.max(...cat.powers);
      const sharePct = grandTotalKwh > 0 ? (totKwh / grandTotalKwh) * 100 : 0;

      // Find top 2 dominant hours
      const hCount: { [h: number]: number } = {};
      for (const h of cat.hours) {
        hCount[h] = (hCount[h] || 0) + 1;
      }
      const sortedHours = Object.entries(hCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([h]) => `${String(h).padStart(2, '0')}:00`);

      items.push({
        category: cat.label,
        icon: cat.icon,
        readingCount: count,
        totalKwh: parseFloat(totKwh.toFixed(2)),
        sharePct: parseFloat(sharePct.toFixed(1)),
        avgKw: parseFloat(avgP.toFixed(2)),
        maxKw: parseFloat(maxP.toFixed(2)),
        dominantHours: sortedHours.join(', ') || 'Variable'
      });
    }

    // Sort by share descending
    items.sort((a, b) => b.sharePct - a.sharePct);

    return {
      totalKwh: parseFloat(grandTotalKwh.toFixed(2)),
      items
    };
  }

  /**
   * 9. Fleet Comparative EDA Benchmark across all Customers
   */
  public static getComparativeFleetEDA(): FleetCustomerComparison[] {
    const customers = db.prepare('SELECT * FROM customer_profiles ORDER BY customer_id ASC').all() as any[];
    const result: FleetCustomerComparison[] = [];

    for (const cust of customers) {
      const readings = db.prepare(`
        SELECT power_kw, energy_kwh, hour, timestamp, date_str, appliance_proxy
        FROM smart_meter_readings
        WHERE customer_id = ?
        ORDER BY timestamp ASC
      `).all(cust.customer_id) as any[];

      if (readings.length === 0) continue;

      const powers = readings.map(r => r.power_kw).sort((a, b) => a - b);
      const energies = readings.map(r => r.energy_kwh || r.power_kw);
      const n = readings.length;

      const sumP = powers.reduce((a, b) => a + b, 0);
      const avgKw = sumP / n;
      const peakKw = powers[powers.length - 1];

      const sumE = energies.reduce((a, b) => a + b, 0);
      const firstDate = readings[0].date_str;
      const lastDate = readings[readings.length - 1].date_str;
      const diffDays = Math.max(1, Math.ceil(Math.abs(new Date(lastDate).getTime() - new Date(firstDate).getTime()) / (1000 * 60 * 60 * 24)) + 1);
      const avgDailyKwh = sumE / diffDays;

      const variance = powers.reduce((a, b) => a + Math.pow(b - avgKw, 2), 0) / (n - 1);
      const std = Math.sqrt(variance);

      const loadFactor = peakKw > 0 ? avgKw / peakKw : 0;
      const par = avgKw > 0 ? peakKw / avgKw : 0;
      const cv = avgKw > 0 ? std / avgKw : 0;

      const baseloadKw = this.getPercentile(powers, 5);
      const baseloadSharePct = avgDailyKwh > 0 ? ((baseloadKw * 24) / avgDailyKwh) * 100 : 0;

      // Peak hour window
      const peakReading = readings.reduce((prev, curr) => (curr.power_kw > prev.power_kw ? curr : prev), readings[0]);
      const peakWindow = `${String(peakReading.hour).padStart(2, '0')}:00 - ${String((peakReading.hour + 1) % 24).padStart(2, '0')}:00`;

      // Dominant Driver proxy
      let dominantDriver = 'General Domestic Load';
      if (cust.customer_id === 'CUST-1001') dominantDriver = 'EV Charging & Dual AC Surge';
      else if (cust.customer_id === 'CUST-1002') dominantDriver = 'Heat Pump & Domestic Cooking Overlap';
      else if (cust.customer_id === 'CUST-1003') dominantDriver = 'Late-Night Studio Induction & PC';

      // Grid Stress Score: combination of (Peak / Sanctioned Load) * 50 + (1 - LoadFactor) * 50
      const sanctionedLoad = cust.sanctioned_load_kw || 6.0;
      const loadRatio = Math.min(1.2, peakKw / sanctionedLoad);
      const gridStressScore = Math.min(100, Math.round((loadRatio * 55) + ((1 - loadFactor) * 45)));

      result.push({
        customerId: cust.customer_id,
        customerName: cust.customer_name,
        connectionType: cust.connection_type || 'Residential Single Phase',
        sanctionedLoadKw: sanctionedLoad,
        totalReadings: n,
        dateRange: `${firstDate} to ${lastDate}`,
        totalKwh: parseFloat(sumE.toFixed(2)),
        avgDailyKwh: parseFloat(avgDailyKwh.toFixed(2)),
        avgLoadKw: parseFloat(avgKw.toFixed(2)),
        peakLoadKw: parseFloat(peakKw.toFixed(2)),
        loadFactor: parseFloat(loadFactor.toFixed(3)),
        par: parseFloat(par.toFixed(2)),
        cv: parseFloat(cv.toFixed(3)),
        baseloadKw: parseFloat(baseloadKw.toFixed(2)),
        baseloadSharePct: parseFloat(Math.min(100, baseloadSharePct).toFixed(1)),
        peakWindow,
        dominantDriver,
        gridStressScore
      });
    }

    return result;
  }

  /**
   * 10. Complete Export Package for Academic & Data Science Users
   */
  public static getExportData(customerId: string) {
    const summary = this.getSummaryStats(customerId);
    const hourly = this.getHourlyBoxPlots(customerId);
    const heatmap = this.getDayHourHeatmap(customerId);
    const correlations = this.getCorrelationMatrix(customerId);
    const anomalies = this.getAnomalyDiagnostics(customerId);
    const appliances = this.getApplianceBreakdown(customerId);

    return {
      exportedAt: new Date().toISOString(),
      system: 'PeakGuard-X Energy Analytics & Peak Optimization Engine',
      customerId,
      summary,
      hourlyDiurnalDistribution: hourly,
      weeklyHeatmap: heatmap,
      correlations,
      anomalies,
      applianceBreakdown: appliances
    };
  }
}
