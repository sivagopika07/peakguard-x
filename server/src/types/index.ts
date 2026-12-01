export interface CustomerProfile {
  customer_id: string;
  customer_name: string;
  address: string;
  connection_type: string;
  sanctioned_load_kw: number;
  tariff_plan: string;
  base_comfort_tolerance: number;
  preferred_shift_window_start: string;
  preferred_shift_window_end: string;
  created_at?: string;
  updated_at?: string;
}

export interface SmartMeterReading {
  id?: number;
  customer_id: string;
  timestamp: string;
  date_str: string;
  hour: number;
  power_kw: number;
  energy_kwh: number;
  voltage_v: number;
  current_a: number;
  appliance_proxy?: string;
  is_simulated?: number;
  created_at?: string;
}

export interface PreprocessingSummary {
  totalRecords: number;
  missingValues: number;
  duplicateRecords: number;
  outliersDetected: number;
  cleanRecords: number;
  dataQualityPct: number;
  isPreprocessed: boolean;
  actionsPerformed: string[];
}

export interface ConsumptionAnalysis {
  customerId: string;
  dateStr: string;
  totalKwh: number;
  averageKw: number;
  maxKw: number;
  peakHour: number;
  peakTimeLabel: string;
  loadFactor: number;
  morningConsumptionKwh: number; // 06:00 - 12:00
  afternoonConsumptionKwh: number; // 12:00 - 17:00
  eveningConsumptionKwh: number; // 17:00 - 21:00
  nightConsumptionKwh: number; // 21:00 - 06:00
  weekdayAvgKwh: number;
  weekendAvgKwh: number;
  hourlyProfile: {
    hour: number;
    hourLabel: string;
    powerKw: number;
    baselineKw: number;
    flexibleKw: number;
  }[];
}

export interface FlexibilityFingerprint {
  customerId: string;
  peakTendency: 'High' | 'Moderate' | 'Low';
  eveningUsageLevel: string;
  flexibleLoadPct: number;
  flexibleLoadKw: number;
  baseLoadKw: number;
  bestShiftWindow: string;
  reboundSensitivity: 'Low' | 'Moderate' | 'High';
  usageStability: string;
  comfortFeasibilityLevel: 'High' | 'Moderate' | 'Low';
  radarScores: {
    peakTendencyScore: number;
    flexibilityScore: number;
    eveningIntensityScore: number;
    stabilityScore: number;
    reboundToleranceScore: number;
    comfortToleranceScore: number;
  };
}

export interface ForecastPoint {
  hour: number;
  timeLabel: string;
  predictedPowerKw: number;
  lowerBoundKw: number;
  upperBoundKw: number;
  baselineKw: number;
  confidenceScore: number;
  isPeak: boolean;
}

export interface PeakRiskFactor {
  factorName: string;
  factorCategory: string;
  contributionPct: number;
  impactKw: number;
  explanation: string;
}

export interface SimulationResult {
  id?: number;
  customerId: string;
  shiftPercentage: number;
  sourceHour: number;
  targetHour: number;
  applianceCategory: string;
  originalPeakKw: number;
  newPeakKw: number;
  peakReductionKw: number;
  loadTransferredKw: number;
  reboundRiskPct: number;
  comfortImpact: 'Low' | 'Moderate' | 'High';
  feasibility: 'High' | 'Medium' | 'Low';
  confidencePct: number;
  safePeakScore: number;
  status: 'SAFE' | 'REJECTED' | 'ACCEPTABLE';
  reboundDetected: boolean;
  reboundMessage: string;
  destinationBaselineKw: number;
  destinationNewKw: number;
  hourlyProfileBefore: number[];
  hourlyProfileAfter: number[];
}

export interface RecommendationItem {
  id?: number;
  customerId: string;
  targetDate: string;
  peakTime: string;
  recommendedAction: string;
  shiftSourceHour: number;
  shiftTargetHour: number;
  shiftKw: number;
  expectedPeakKw: number;
  expectedReductionKw: number;
  reboundRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  comfortImpactLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  confidencePct: number;
  safePeakScore: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export interface ActualResultItem {
  id?: number;
  customerId: string;
  recommendationId?: number;
  eventDate: string;
  predictedPeakKw: number;
  actualPeakKw: number;
  actualPeakTime: string;
  peakReductionAchievedKw: number;
  predictionErrorKw: number;
  actualLoadTransferredKw: number;
  reboundOccurred: boolean;
  status: string;
}

export interface CustomerFeedbackItem {
  id?: number;
  customerId: string;
  recommendationId?: number;
  rating: 'Very useful' | 'Useful' | 'Neutral' | 'Not useful';
  outcomeStatus: string;
  comments?: string;
  profileUpdated: boolean;
  createdAt?: string;
}
