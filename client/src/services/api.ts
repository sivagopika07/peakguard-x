import type {
  CustomerProfile,
  SmartMeterReading,
  PreprocessingSummary,
  ConsumptionAnalysis,
  FlexibilityFingerprint,
  ForecastResult,
  PeakDetectionResult,
  PeakRiskFactor,
  SimulationResult,
  RecommendationItem,
  ActualResultItem,
  HistoryItem,
  AdminMetrics
} from '../types';

const API_BASE = '/api';

export const api = {
  // =========================================================
  // 1. Customers
  // =========================================================

  async getCustomers(): Promise<CustomerProfile[]> {
    const res = await fetch(`${API_BASE}/customers`);

    if (!res.ok) {
      throw new Error(
        `Customers request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.customers || [];
  },

  // =========================================================
  // 2. Smart Meter Readings - Existing SQLite/API
  // =========================================================

  async getReadings(params: {
    customerId?: string;
    date?: string;
    hour?: number;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    readings: SmartMeterReading[];
    total: number;
    totalPages: number;
    page: number;
  }> {
    const query = new URLSearchParams();

    if (params.customerId) {
      query.append(
        'customerId',
        params.customerId
      );
    }

    if (params.date) {
      query.append(
        'date',
        params.date
      );
    }

    if (params.hour !== undefined) {
      query.append(
        'hour',
        params.hour.toString()
      );
    }

    if (params.search) {
      query.append(
        'search',
        params.search
      );
    }

    if (params.page) {
      query.append(
        'page',
        params.page.toString()
      );
    }

    if (params.limit) {
      query.append(
        'limit',
        params.limit.toString()
      );
    }

    const res = await fetch(
      `${API_BASE}/smart-meter/readings?${query.toString()}`
    );

    if (!res.ok) {
      throw new Error(
        `Smart-meter readings request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  // =========================================================
  // Upload CSV
  // =========================================================

  async uploadCsv(
    file: File
  ): Promise<{
    success: boolean;
    message: string;
    recordsImported?: number;
    error?: string;
  }> {
    const formData = new FormData();

    formData.append(
      'file',
      file
    );

    const res = await fetch(
      `${API_BASE}/smart-meter/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    if (!res.ok) {
      throw new Error(
        `CSV upload failed: ${res.status}`
      );
    }

    return await res.json();
  },

  // =========================================================
  // 3. Existing Preprocessing
  // =========================================================

  async getPreprocessingSummary(
    customerId: string
  ): Promise<PreprocessingSummary> {
    const res = await fetch(
      `${API_BASE}/preprocess/summary?customerId=${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `Preprocessing summary request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.summary;
  },

  async runPreprocessing(
    customerId: string
  ): Promise<{
    success: boolean;
    summary: PreprocessingSummary;
    message: string;
  }> {
    const res = await fetch(
      `${API_BASE}/preprocess`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerId
        })
      }
    );

    if (!res.ok) {
      throw new Error(
        `Preprocessing request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  // =========================================================
  // 4. Hadoop / HDFS Data Processing
  // =========================================================

  /**
   * Get smart-meter readings directly from HDFS.
   *
   * Hadoop/HDFS is the source of truth for the
   * smart-meter dataset.
   */
  async getHadoopReadings(
    customerId: string,
    page = 1,
    limit = 25
  ): Promise<{
    readings: {
      customer_id: string;
      date: string;
      day: string;
      weekday: string;
      hour: number;
      timestamp: string;
      base_load_kw: number | null;
      ev_load_kw: number | null;
      hvac_load_kw: number | null;
      water_heater_kw: number | null;
      washing_machine_kw: number | null;
      flexible_load_kw: number | null;
      total_load_kw: number | null;
      feeder_capacity_kw: number | null;
      tou_period: string;
      peak_flag: number | null;
      daily_peak_kw: number | null;
      daily_peak_hour: number | null;
      next_hour_load_kw: number | null;
    }[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });

    const res = await fetch(
      `${API_BASE}/hadoop/readings/${encodeURIComponent(
        customerId
      )}?${query.toString()}`
    );

    if (!res.ok) {
      throw new Error(
        `Hadoop readings request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  /**
   * Check Hadoop/HDFS availability.
   */
  async getHadoopStatus(): Promise<{
    success: boolean;
    hdfsAvailable: boolean;
    rawDatasetExists: boolean;
    message: string;
  }> {
    const res = await fetch(
      `${API_BASE}/hadoop/status`
    );

    if (!res.ok) {
      throw new Error(
        `Hadoop status request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  /**
   * Get preprocessing/data-quality summary
   * directly from Hadoop/HDFS.
   */
  async getHadoopPreprocessingSummary(
    customerId: string
  ): Promise<{
    success: boolean;
    summary: {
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
    };
  }> {
    const res = await fetch(
      `${API_BASE}/hadoop/preprocessing/${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `Hadoop preprocessing summary request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  /**
   * Run Hadoop/HDFS preprocessing.
   */
  async runHadoopPreprocessing(
    customerId: string
  ): Promise<{
    success: boolean;
    summary: {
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
    };
    message: string;
  }> {
    const res = await fetch(
      `${API_BASE}/hadoop/preprocess`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerId
        })
      }
    );

    if (!res.ok) {
      throw new Error(
        `Hadoop preprocessing request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  // =========================================================
  // 5. Consumption Analysis
  // =========================================================

  async getConsumptionAnalysis(
    customerId: string,
    date = '2026-09-11'
  ): Promise<ConsumptionAnalysis> {
    const res = await fetch(
      `${API_BASE}/consumption/analysis?customerId=${encodeURIComponent(
        customerId
      )}&date=${encodeURIComponent(date)}`
    );

    if (!res.ok) {
      throw new Error(
        `Consumption analysis request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.analysis;
  },

  // =========================================================
  // 6. Flexibility Fingerprint
  // =========================================================

  async getFlexibilityFingerprint(
    customerId: string
  ): Promise<FlexibilityFingerprint> {
    const res = await fetch(
      `${API_BASE}/flexibility/${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `Flexibility request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.fingerprint;
  },

  // =========================================================
  // 7. Forecasting
  // =========================================================

  async getForecast(
    customerId: string,
    date = '2026-09-11'
  ): Promise<ForecastResult> {
    const res = await fetch(
      `${API_BASE}/forecast/${encodeURIComponent(
        customerId
      )}?date=${encodeURIComponent(date)}`
    );

    if (!res.ok) {
      throw new Error(
        `Forecast request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.forecast;
  },

  // =========================================================
  // 8. Peak Risk & Causes
  // =========================================================

  async getPeakRisk(
    customerId: string,
    date = '2026-09-11'
  ): Promise<PeakDetectionResult> {
    const res = await fetch(
      `${API_BASE}/peak-risk/${encodeURIComponent(
        customerId
      )}?date=${encodeURIComponent(date)}`
    );

    if (!res.ok) {
      throw new Error(
        `Peak-risk request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.analysis;
  },

  async getRiskCauses(
    customerId: string
  ): Promise<PeakRiskFactor[]> {
    const res = await fetch(
      `${API_BASE}/peak-risk/${encodeURIComponent(
        customerId
      )}/causes`
    );

    if (!res.ok) {
      throw new Error(
        `Risk causes request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.causes || [];
  },

  // =========================================================
  // 9. Simulation
  // =========================================================

  async runSimulation(payload: {
    customerId: string;
    shiftPercentage: number;
    sourceHour?: number;
    targetHour?: number;
    applianceCategory?: string;
  }): Promise<SimulationResult> {
    const res = await fetch(
      `${API_BASE}/simulation`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    if (!res.ok) {
      throw new Error(
        `Simulation request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.simulation;
  },

  async getSimulationPresets(
    customerId: string
  ): Promise<SimulationResult[]> {
    const res = await fetch(
      `${API_BASE}/simulation/presets/${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `Simulation presets request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.presets || [];
  },

  // =========================================================
  // 10. Recommendation
  // =========================================================

  async getRecommendation(
    customerId: string
  ): Promise<RecommendationItem> {
    const res = await fetch(
      `${API_BASE}/recommendation?customerId=${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `Recommendation request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.recommendation;
  },

  async updateRecommendationAction(
    recommendationId: number,
    action: 'ACCEPT' | 'REJECT'
  ): Promise<any> {
    const res = await fetch(
      `${API_BASE}/recommendation/action`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          recommendationId,
          action
        })
      }
    );

    if (!res.ok) {
      throw new Error(
        `Recommendation action failed: ${res.status}`
      );
    }

    return await res.json();
  },

  // =========================================================
  // 11. Actual Results
  // =========================================================

  async getActualResult(
    customerId: string
  ): Promise<ActualResultItem> {
    const res = await fetch(
      `${API_BASE}/actual-result?customerId=${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `Actual-result request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.actualResult;
  },

  // =========================================================
  // 12. Feedback
  // =========================================================

  async submitFeedback(payload: {
    customerId: string;
    recommendationId?: number;
    rating: string;
    feedbackTag: string;
    userNotes?: string;
  }): Promise<{
    success: boolean;
    message: string;
    profileUpdated: boolean;
    customer: CustomerProfile;
  }> {
    const res = await fetch(
      `${API_BASE}/feedback`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    if (!res.ok) {
      throw new Error(
        `Feedback request failed: ${res.status}`
      );
    }

    return await res.json();
  },

  // =========================================================
  // 13. History
  // =========================================================

  async getHistory(
    customerId: string
  ): Promise<HistoryItem[]> {
    const res = await fetch(
      `${API_BASE}/history/${encodeURIComponent(
        customerId
      )}`
    );

    if (!res.ok) {
      throw new Error(
        `History request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.history || [];
  },

  // =========================================================
  // 14. Admin Metrics
  // =========================================================

  async getAdminMetrics(): Promise<AdminMetrics> {
    const res = await fetch(
      `${API_BASE}/admin/metrics`
    );

    if (!res.ok) {
      throw new Error(
        `Admin metrics request failed: ${res.status}`
      );
    }

    const data = await res.json();

    return data.metrics;
  },

  // =========================================================
  // 15. Reset / Re-seed
  // =========================================================

  async resetSeed(): Promise<{
    success: boolean;
    message: string;
  }> {
    const res = await fetch(
      `${API_BASE}/seed`,
      {
        method: 'POST'
      }
    );

    if (!res.ok) {
      throw new Error(
        `Reset seed request failed: ${res.status}`
      );
    }

    return await res.json();
  }
};