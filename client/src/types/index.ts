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
}

export interface SmartMeterReading {
  id: number;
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
  morningConsumptionKwh: number;
  afternoonConsumptionKwh: number;
  eveningConsumptionKwh: number;
  nightConsumptionKwh: number;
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

export interface ForecastResult {
  customerId: string;
  forecastDate: string;
  horizonHours: number;
  engineName: string;
  isDemoHeuristic: boolean;
  academicNotice: string;
  evaluationMetrics: {
    maeKw: number;
    rmseKw: number;
    mapePct: number;
    peakDetectionAccuracyPct: number;
    isBenchmarkPlaceholder: boolean;
  };
  forecastPoints: ForecastPoint[];
}

export interface PeakDetectionResult {
  customerId: string;
  targetDate: string;
  peakHour: number;
  peakTimeLabel: string;
  predictedPeakKw: number;
  baselineKw: number;
  peakExcessKw: number;
  gridCapacityKw: number;
  peakSeverity: 'CRITICAL' | 'ELEVATED' | 'MODERATE';
  peakRiskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  flexibleLoadKw: number;
  baseLoadKw: number;
  flexibleLoadPct: number;
  riskProbabilityExplanation: string;
  avoidablePeakPrinciple: string;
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

export interface HistoryItem {
  id: number;
  date: string;
  peakRiskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  peakTime: string;
  predictedPeakKw: number;
  actualPeakKw: number;
  peakReductionKw: number;
  mainCause: string;
  intervention: string;
  result: string;
  reboundDetected: boolean;
  customerFeedback: string;
}

export interface AdminMetrics {
  totalCustomers: number;
  totalSmartMeterRecords: number;
  preprocessedRecords: number;
  fleetAveragePeakRiskPct: number;
  successfulInterventionsCount: number;
  reboundEventsInterceptedCount: number;
  averagePeakReductionKw: number;
  averageSafePeakScore: number;
  feedbackPositiveRatioPct: number;
  modelEvaluationBenchmarks: {
    maeKw: number;
    rmseKw: number;
    mapePct: number;
    peakDetectionAccuracyPct: number;
    isBenchmarkPlaceholder: boolean;
    notice: string;
  };
  feedbackStats: {
    veryUseful: number;
    useful: number;
    neutral: number;
    notUseful: number;
  };
}
