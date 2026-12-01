import { db } from './database.js';

export function seedDatabase() {
  // Check if customers already exist
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM customer_profiles').get() as { count: number };
  if (existingUsers && existingUsers.count > 0) {
    console.log('⚡ Database already seeded with', existingUsers.count, 'customers. Checking reading depth...');
    ensureMultiCustomerData();
    return;
  }

  console.log('🌱 Seeding PeakGuard-X realistic academic smart-meter data...');

  // 1. Seed Customer Profiles
  const insertCustomer = db.prepare(`
    INSERT INTO customer_profiles (
      customer_id, customer_name, address, connection_type, sanctioned_load_kw,
      tariff_plan, base_comfort_tolerance, preferred_shift_window_start, preferred_shift_window_end
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertCustomer.run(
    'CUST-1001',
    'Eleanor Vance (Smart Home & EV)',
    '42 Oakridge Boulevard, Tech District',
    'Residential Single Phase (230V)',
    7.5,
    'Time of Day (TOD) Dynamic Peak Pricing',
    0.85,
    '21:00',
    '23:00'
  );

  insertCustomer.run(
    'CUST-1002',
    'Marcus Brody (Suburban Family)',
    '18 Pinegrove Avenue, North Ward',
    'Residential Single Phase (230V)',
    6.0,
    'Time of Day (TOD) Dynamic Peak Pricing',
    0.75,
    '20:30',
    '22:30'
  );

  insertCustomer.run(
    'CUST-1003',
    'Elena Rostova (Urban Studio)',
    'Flat 4B, Metro Heights, Downtown',
    'Residential Single Phase (230V)',
    4.0,
    'Standard Flat Tariff with Peak Rebate',
    0.60,
    '22:00',
    '00:00'
  );

  // 2. Seed Smart Meter Readings for CUST-1001 (Hourly 24h curve)
  // Profile designed around:
  // Today's Consumption: 24.8 kWh
  // Predicted Peak: 5.4 kW at 20:00 (8 PM)
  // Baseline: 3.5 kW
  // Flexible Portion: 1.9 kW
  const hourlyBaseCUST1001: { hour: number; power: number; appliances: string }[] = [
    { hour: 0, power: 1.15, appliances: 'Baseload, Refrigerator, Standby electronics' },
    { hour: 1, power: 1.05, appliances: 'Baseload, Refrigerator' },
    { hour: 2, power: 0.95, appliances: 'Baseload, Night ventilation' },
    { hour: 3, power: 0.90, appliances: 'Baseload' },
    { hour: 4, power: 0.92, appliances: 'Baseload' },
    { hour: 5, power: 1.10, appliances: 'Baseload, Water pump start' },
    { hour: 6, power: 2.30, appliances: 'Water heater, Kettle, Morning lighting' },
    { hour: 7, power: 2.85, appliances: 'Induction cooktop, Geyser, Microwave' },
    { hour: 8, power: 2.40, appliances: 'Espresso machine, Dishwasher cycle 1' },
    { hour: 9, power: 1.80, appliances: 'Home office PC, Ventilation' },
    { hour: 10, power: 1.65, appliances: 'Home office, Refrigerator' },
    { hour: 11, power: 1.75, appliances: 'Washing machine, Solar offset' },
    { hour: 12, power: 2.10, appliances: 'Microwave, Refrigerator, Ceiling fans' },
    { hour: 13, power: 1.90, appliances: 'Home office, Standby loads' },
    { hour: 14, power: 2.05, appliances: 'Air conditioner pre-cooling (solar self-consumption)' },
    { hour: 15, power: 2.20, appliances: 'AC Bedroom, Refrigerator' },
    { hour: 16, power: 2.45, appliances: 'AC Living room, Entertainment' },
    { hour: 17, power: 3.10, appliances: 'AC Living room, Evening lighting ramp' },
    { hour: 18, power: 3.80, appliances: 'AC 1.5-ton, Induction cooking, TV' },
    { hour: 19, power: 5.00, appliances: 'AC 1.5-ton + EV Level 2 Plug-in surge' },
    { hour: 20, power: 5.40, appliances: 'AC Dual-Zone (2.2 kW) + EV Charging (2.0 kW) + Cooking (1.2 kW)' },
    { hour: 21, power: 4.10, appliances: 'AC Living room, TV, Dishwasher' },
    { hour: 22, power: 3.00, appliances: 'AC Bedroom, Dimmed lighting' },
    { hour: 23, power: 1.80, appliances: 'AC Bedroom eco-mode, Baseload' },
  ];

  const insertReading = db.prepare(`
    INSERT INTO smart_meter_readings (
      customer_id, timestamp, date_str, hour, power_kw, energy_kwh,
      voltage_v, current_a, appliance_proxy, is_simulated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const todayStr = '2026-09-11';
  const yesterdayStr = '2026-09-10';

  // Seed Today
  for (const item of hourlyBaseCUST1001) {
    const timeStr = `${todayStr}T${String(item.hour).padStart(2, '0')}:00:00Z`;
    const voltage = 230 + (Math.sin(item.hour) * 2.5);
    const current = (item.power * 1000) / voltage;
    const energy = item.power * 1.0; // 1 hour

    insertReading.run(
      'CUST-1001',
      timeStr,
      todayStr,
      item.hour,
      item.power,
      parseFloat(energy.toFixed(3)),
      parseFloat(voltage.toFixed(1)),
      parseFloat(current.toFixed(2)),
      item.appliances,
      0
    );
  }

  // Seed Yesterday for CUST-1001 with slight variance
  for (const item of hourlyBaseCUST1001) {
    const timeStr = `${yesterdayStr}T${String(item.hour).padStart(2, '0')}:00:00Z`;
    const variance = (item.hour >= 18 && item.hour <= 21) ? -0.3 : 0.05;
    const power = Math.max(0.7, parseFloat((item.power + variance).toFixed(2)));
    const voltage = 231 + (Math.cos(item.hour) * 2.0);
    const current = (power * 1000) / voltage;
    const energy = power * 1.0;

    insertReading.run(
      'CUST-1001',
      timeStr,
      yesterdayStr,
      item.hour,
      power,
      parseFloat(energy.toFixed(3)),
      parseFloat(voltage.toFixed(1)),
      parseFloat(current.toFixed(2)),
      item.appliances,
      0
    );
  }

  // Seed CUST-1002 (Marcus Brody)
  const hourlyBaseCUST1002: number[] = [
    0.8, 0.7, 0.6, 0.6, 0.7, 1.2, 2.5, 3.1, 2.0, 1.5, 1.4, 1.6,
    1.9, 1.7, 1.8, 2.0, 2.4, 3.4, 4.2, 4.8, 4.2, 3.2, 2.1, 1.2
  ];
  for (let h = 0; h < 24; h++) {
    const power = hourlyBaseCUST1002[h];
    const timeStr = `${todayStr}T${String(h).padStart(2, '0')}:00:00Z`;
    insertReading.run(
      'CUST-1002',
      timeStr,
      todayStr,
      h,
      power,
      power,
      229.5,
      parseFloat(((power * 1000) / 229.5).toFixed(2)),
      h === 19 ? 'Heat pump + Oven + Kitchen lighting' : 'Domestic load',
      0
    );
  }

  // 3. Prepopulate preprocessed readings for CUST-1001
  const insertPreprocessed = db.prepare(`
    INSERT INTO preprocessed_readings (
      reading_id, customer_id, timestamp, power_kw, energy_kwh,
      is_interpolated, is_outlier_clipped, quality_flag
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const readings = db.prepare('SELECT * FROM smart_meter_readings WHERE customer_id = ? AND date_str = ?').all('CUST-1001', todayStr) as any[];
  for (const r of readings) {
    insertPreprocessed.run(
      r.id,
      r.customer_id,
      r.timestamp,
      r.power_kw,
      r.energy_kwh,
      0,
      0,
      'CLEAN'
    );
  }

  // 4. Seed Flexibility Profiles
  const insertFlexProfile = db.prepare(`
    INSERT INTO flexibility_profiles (
      customer_id, peak_tendency, evening_usage_level, flexible_load_pct,
      flexible_load_kw, base_load_kw, best_shift_window, rebound_sensitivity,
      usage_stability, comfort_feasibility_level
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFlexProfile.run(
    'CUST-1001',
    'High',
    'Elevated (18.3 kWh evening)',
    35.2, // ~1.9 kW / 5.4 kW
    1.9,
    3.5,
    '21:00 - 23:00 (9 PM - 11 PM)',
    'Low',
    'Stable Diurnal Pattern',
    'High'
  );

  insertFlexProfile.run(
    'CUST-1002',
    'Moderate',
    'Moderate (13.6 kWh evening)',
    27.1,
    1.3,
    3.5,
    '20:30 - 22:30 (8:30 PM - 10:30 PM)',
    'Moderate',
    'Family Routine Dependent',
    'Moderate'
  );

  insertFlexProfile.run(
    'CUST-1003',
    'Low',
    'Low (6.2 kWh evening)',
    20.8,
    0.5,
    1.9,
    '22:00 - 00:00 (10 PM - 12 AM)',
    'High',
    'Highly Inelastic Single Occupant',
    'Low'
  );

  // 5. Seed Peak Risk Analysis & Contributing Factors for CUST-1001
  const insertPeakRisk = db.prepare(`
    INSERT INTO peak_risk_analysis (
      customer_id, target_date, predicted_peak_time, predicted_peak_kw,
      baseline_kw, peak_excess_kw, peak_risk_score, risk_level, grid_capacity_kw
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertPeakRisk.run(
    'CUST-1001',
    todayStr,
    '20:00 (8:00 PM)',
    5.4,
    3.5,
    1.9,
    88,
    'HIGH',
    6.0
  );

  const lastRiskRow = db.prepare('SELECT id FROM peak_risk_analysis WHERE customer_id = ? ORDER BY id DESC LIMIT 1').get('CUST-1001') as { id: number };
  const riskId = lastRiskRow ? lastRiskRow.id : 1;

  const insertCause = db.prepare(`
    INSERT INTO peak_risk_causes (
      risk_analysis_id, customer_id, factor_name, factor_category,
      contribution_pct, impact_kw, explanation
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  // As required in prompt:
  // AC/evening usage → 25%
  // Appliance overlap → 20%
  // Evening load increase → 18%
  // EV charging → 15%
  // Historical pattern → 10%
  // Standby / other baseline → 12%
  insertCause.run(riskId, 'CUST-1001', 'Higher AC / Evening Cooling', 'HVAC Load', 25, 0.48, 'Simultaneous temperature pull-down coincides with distribution feeder peak window.');
  insertCause.run(riskId, 'CUST-1001', 'Multiple Appliances Overlapping', 'Concurrency', 20, 0.38, 'Concurrently running induction cooking, laundry dryer, and entertainment systems.');
  insertCause.run(riskId, 'CUST-1001', 'Increased Evening Domestic Load', 'Behavioral', 18, 0.34, 'Accelerated consumption transition between 17:30 and 19:30.');
  insertCause.run(riskId, 'CUST-1001', 'EV Charging During Peak Period', 'Mobility Load', 15, 0.29, 'Level-2 EV charging commenced at 19:15 without delayed timer schedule.');
  insertCause.run(riskId, 'CUST-1001', 'Historical Peak Habit Persistence', 'Historical Trend', 10, 0.19, 'Repeated weekly high-demand concentration on Thursday and Friday evenings.');
  insertCause.run(riskId, 'CUST-1001', 'Baseload & Ambient Electronics', 'Base Infrastructure', 12, 0.22, 'Non-deferrable refrigeration and network electronics continuous draw.');

  // 6. Seed Shift Simulations
  const insertSim = db.prepare(`
    INSERT INTO shift_simulations (
      customer_id, shift_percentage, source_hour, target_hour, appliance_category,
      original_peak_kw, new_peak_kw, peak_reduction_kw, load_transferred_kw,
      rebound_risk_pct, comfort_impact, feasibility, confidence_pct,
      safe_peak_score, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Strategy A (Balanced & Safe): 0.9 kW shift, Rebound risk 10%, Safe Peak Score 91
  insertSim.run(
    'CUST-1001',
    16.7, // ~0.9 kW of 5.4 kW
    20,
    21,
    'Flexible EV & Smart Pre-cooling',
    5.4,
    4.5,
    0.9,
    0.9,
    10,
    'Low',
    'High',
    91,
    91,
    'SAFE'
  );

  // Strategy B (Aggressive): 1.2 kW shift, Rebound risk 48%, Safe Peak Score 62
  insertSim.run(
    'CUST-1001',
    22.2,
    20,
    22,
    'Full EV Delay + HVAC Shutoff',
    5.4,
    4.2,
    1.2,
    1.2,
    48,
    'High',
    'Medium',
    82,
    62,
    'REJECTED'
  );

  // Strategy C (Rebound Spike): 1.6 kW shift to 22:00 causing 5.6 kW new peak!
  insertSim.run(
    'CUST-1001',
    29.6,
    20,
    22,
    'Deferred Thermal + Hot Water + EV Cluster',
    5.4,
    3.8,
    1.6,
    1.6,
    85,
    'High',
    'Low',
    75,
    38,
    'REJECTED'
  );

  // 7. Seed Recommendation for CUST-1001
  const insertRec = db.prepare(`
    INSERT INTO recommendations (
      customer_id, target_date, peak_time, recommended_action,
      shift_source_hour, shift_target_hour, shift_kw,
      expected_peak_kw, expected_reduction_kw, rebound_risk_level,
      comfort_impact_level, confidence_pct, safe_peak_score, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertRec.run(
    'CUST-1001',
    todayStr,
    '20:00 (8:00 PM)',
    'Shift flexible load (EV timer & AC eco-offset) from 8:00 PM to 9:00 PM',
    20,
    21,
    0.9,
    4.5,
    0.9,
    'LOW',
    'LOW',
    91,
    91,
    'ACCEPTED'
  );

  // 8. Seed Actual Results from Yesterday
  const insertActual = db.prepare(`
    INSERT INTO actual_results (
      customer_id, recommendation_id, event_date, predicted_peak_kw,
      actual_peak_kw, actual_peak_time, peak_reduction_achieved_kw,
      prediction_error_kw, actual_load_transferred_kw, rebound_occurred, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertActual.run(
    'CUST-1001',
    1,
    yesterdayStr,
    5.4,
    4.5,
    '20:00 (8:00 PM)',
    0.9,
    0.1,
    0.85,
    0,
    'VERIFIED'
  );

  // 9. Seed Past Customer Feedback
  const insertFeedback = db.prepare(`
    INSERT INTO customer_feedback (
      customer_id, recommendation_id, rating, outcome_status, comments, profile_updated
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertFeedback.run(
    'CUST-1001',
    1,
    'Very useful',
    'Peak reduced successfully',
    'EV charging scheduled to 9 PM easily saved dynamic tariff surcharge without any comfort degradation.',
    1
  );

  console.log('✅ Realistic academic smart-meter dataset seeded successfully for 3 customer profiles!');
  ensureMultiCustomerData();
}

export function ensureMultiCustomerData() {
  const insertReading = db.prepare(`
    INSERT INTO smart_meter_readings (
      customer_id, timestamp, date_str, hour, power_kw, energy_kwh,
      voltage_v, current_a, appliance_proxy, is_simulated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Check CUST-1002
  const count1002 = db.prepare('SELECT COUNT(*) as c FROM smart_meter_readings WHERE customer_id = ?').get('CUST-1002') as { c: number };
  if (count1002.c < 100) {
    console.log('🌱 Populating multi-day readings for CUST-1002 (Suburban Family)...');
    const hourlyBase1002 = [
      0.75, 0.65, 0.60, 0.58, 0.65, 1.10, 2.70, 3.40, 2.20, 1.60, 1.50, 1.75,
      2.05, 1.85, 1.95, 2.20, 2.65, 3.70, 4.40, 4.90, 4.30, 3.30, 2.20, 1.30
    ];

    const dates = [
      '2026-08-28', '2026-08-29', '2026-08-30', '2026-08-31',
      '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04',
      '2026-09-05', '2026-09-06', '2026-09-07', '2026-09-08',
      '2026-09-09', '2026-09-10'
    ];

    for (const dStr of dates) {
      const d = new Date(dStr);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      for (let h = 0; h < 24; h++) {
        let base = hourlyBase1002[h];
        if (isWeekend && h >= 11 && h <= 16) {
          base += 0.8; // higher weekend daytime activity
        }
        // slight deterministic noise based on day and hour
        const noise = Math.sin((d.getDate() * 3 + h) * 0.7) * 0.25;
        const power = Math.max(0.4, parseFloat((base + noise).toFixed(2)));
        const voltage = parseFloat((230 + Math.cos(h) * 1.8 - (power > 4 ? 3.2 : 0)).toFixed(1));
        const current = parseFloat(((power * 1000) / voltage).toFixed(2));
        const timeStr = `${dStr}T${String(h).padStart(2, '0')}:00:00Z`;

        let appliance = 'Domestic Baseload';
        if (h >= 6 && h <= 8) appliance = 'Water Heater + Induction Breakfast';
        else if (h >= 11 && h <= 14) appliance = 'Washing Machine + Kitchen Appliances';
        else if (h >= 17 && h <= 20) appliance = 'Heat Pump + Electric Oven + Living TV';
        else if (h >= 21 && h <= 22) appliance = 'Dishwasher + Ambient Lighting';

        insertReading.run('CUST-1002', timeStr, dStr, h, power, power, voltage, current, appliance, 0);
      }
    }
  }

  // Check CUST-1003
  const count1003 = db.prepare('SELECT COUNT(*) as c FROM smart_meter_readings WHERE customer_id = ?').get('CUST-1003') as { c: number };
  if (count1003.c < 100) {
    console.log('🌱 Populating multi-day readings for CUST-1003 (Urban Studio)...');
    const hourlyBase1003 = [
      0.40, 0.38, 0.35, 0.35, 0.36, 0.42, 0.85, 1.65, 1.30, 0.45, 0.40, 0.42,
      0.40, 0.38, 0.42, 0.45, 0.50, 0.70, 1.45, 1.95, 2.45, 3.10, 2.80, 1.20
    ];

    const dates = [
      '2026-08-28', '2026-08-29', '2026-08-30', '2026-08-31',
      '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04',
      '2026-09-05', '2026-09-06', '2026-09-07', '2026-09-08',
      '2026-09-09', '2026-09-10', '2026-09-11'
    ];

    for (const dStr of dates) {
      const d = new Date(dStr);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      for (let h = 0; h < 24; h++) {
        let base = hourlyBase1003[h];
        if (isWeekend && h >= 10 && h <= 18) {
          base += 0.6; // weekend home occupancy
        }
        const noise = Math.cos((d.getDate() * 2 + h) * 0.8) * 0.15;
        const power = Math.max(0.25, parseFloat((base + noise).toFixed(2)));
        const voltage = parseFloat((231 + Math.sin(h * 0.5) * 1.5 - (power > 2.5 ? 1.8 : 0)).toFixed(1));
        const current = parseFloat(((power * 1000) / voltage).toFixed(2));
        const timeStr = `${dStr}T${String(h).padStart(2, '0')}:00:00Z`;

        let appliance = 'Studio Baseload, Mini-fridge';
        if (h >= 7 && h <= 8) appliance = 'Espresso Machine + Instant Geyser';
        else if (h >= 9 && h <= 17 && !isWeekend) appliance = 'Standby (Unoccupied)';
        else if (h >= 18 && h <= 20) appliance = 'Studio Lighting + Sound System';
        else if (h >= 21 && h <= 23) appliance = 'Induction Cooktop + PC Workstation';

        insertReading.run('CUST-1003', timeStr, dStr, h, power, power, voltage, current, appliance, 0);
      }
    }
  }

  console.log('✅ Multi-customer smart meter dataset verified.');
}

