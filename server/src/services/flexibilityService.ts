import { db } from '../db/database.js';
import { FlexibilityFingerprint } from '../types/index.js';

export class FlexibilityService {
  static getFingerprint(customerId: string = 'CUST-1001'): FlexibilityFingerprint {
    const row = db.prepare('SELECT * FROM flexibility_profiles WHERE customer_id = ?').get(customerId) as any;

    if (!row) {
      // Default fallback fingerprint
      return {
        customerId,
        peakTendency: 'High',
        eveningUsageLevel: 'Elevated (18.3 kWh)',
        flexibleLoadPct: 35.2,
        flexibleLoadKw: 1.9,
        baseLoadKw: 3.5,
        bestShiftWindow: '21:00 - 23:00 (9 PM - 11 PM)',
        reboundSensitivity: 'Low',
        usageStability: 'Stable Diurnal Pattern',
        comfortFeasibilityLevel: 'High',
        radarScores: {
          peakTendencyScore: 88,
          flexibilityScore: 78,
          eveningIntensityScore: 84,
          stabilityScore: 82,
          reboundToleranceScore: 85,
          comfortToleranceScore: 75
        }
      };
    }

    // Map radar scores based on customer characteristics
    let radarScores = {
      peakTendencyScore: row.peak_tendency === 'High' ? 88 : row.peak_tendency === 'Moderate' ? 62 : 35,
      flexibilityScore: Math.min(100, Math.round(row.flexible_load_pct * 2.2)),
      eveningIntensityScore: row.customer_id === 'CUST-1001' ? 85 : row.customer_id === 'CUST-1002' ? 68 : 42,
      stabilityScore: 80,
      reboundToleranceScore: row.rebound_sensitivity === 'Low' ? 85 : row.rebound_sensitivity === 'Moderate' ? 55 : 30,
      comfortToleranceScore: row.comfort_feasibility_level === 'High' ? 80 : row.comfort_feasibility_level === 'Moderate' ? 60 : 40
    };

    return {
      customerId: row.customer_id,
      peakTendency: row.peak_tendency,
      eveningUsageLevel: row.evening_usage_level,
      flexibleLoadPct: row.flexible_load_pct,
      flexibleLoadKw: row.flexible_load_kw,
      baseLoadKw: row.base_load_kw,
      bestShiftWindow: row.best_shift_window,
      reboundSensitivity: row.rebound_sensitivity,
      usageStability: row.usage_stability,
      comfortFeasibilityLevel: row.comfort_feasibility_level,
      radarScores
    };
  }

  static updateProfileWindow(customerId: string, newStart: string, newEnd: string, newSensitivity?: 'Low' | 'Moderate' | 'High') {
    const bestWindow = `${newStart} - ${newEnd}`;
    if (newSensitivity) {
      db.prepare(`
        UPDATE flexibility_profiles 
        SET best_shift_window = ?, rebound_sensitivity = ?, updated_at = CURRENT_TIMESTAMP
        WHERE customer_id = ?
      `).run(bestWindow, newSensitivity, customerId);
    } else {
      db.prepare(`
        UPDATE flexibility_profiles 
        SET best_shift_window = ?, updated_at = CURRENT_TIMESTAMP
        WHERE customer_id = ?
      `).run(bestWindow, customerId);
    }

    // Also synchronize customer_profiles table
    db.prepare(`
      UPDATE customer_profiles
      SET preferred_shift_window_start = ?, preferred_shift_window_end = ?
      WHERE customer_id = ?
    `).run(newStart, newEnd, customerId);
  }
}
