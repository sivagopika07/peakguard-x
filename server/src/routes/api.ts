import { Router, Request, Response } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

import { db } from '../db/database.js';
import { PreprocessService } from '../services/preprocessService.js';
import { ConsumptionService } from '../services/consumptionService.js';
import { FlexibilityService } from '../services/flexibilityService.js';
import { ForecastService } from '../services/forecastService.js';
import { RiskService } from '../services/riskService.js';
import { SimulationService } from '../services/simulationService.js';
import { LearningService } from '../services/learningService.js';
import { seedDatabase } from '../db/seeder.js';
import { HadoopService } from '../services/hadoopService.js';

export const router = Router();

const upload = multer({ dest: 'uploads/' });

// =========================================================
// 1. Customers List
// =========================================================

router.get('/customers', (req: Request, res: Response) => {
  const customers = db
    .prepare('SELECT * FROM customer_profiles ORDER BY customer_id ASC')
    .all();

  res.json({
    success: true,
    customers
  });
});

// =========================================================
// 2. Smart Meter Readings
// =========================================================

router.get(
  '/smart-meter/readings',
  (req: Request, res: Response) => {
    const customerId =
      (req.query.customerId as string) || 'CUST-1001';

    const dateStr =
      req.query.date as string;

    const hour = req.query.hour
      ? parseInt(req.query.hour as string)
      : undefined;

    const search =
      req.query.search as string;

    const page =
      parseInt((req.query.page as string) || '1');

    const limit =
      parseInt((req.query.limit as string) || '50');

    const offset =
      (page - 1) * limit;

    let query =
      'SELECT * FROM smart_meter_readings WHERE customer_id = ?';

    const params: any[] = [customerId];

    if (dateStr) {
      query += ' AND date_str = ?';
      params.push(dateStr);
    }

    if (
      hour !== undefined &&
      !isNaN(hour)
    ) {
      query += ' AND hour = ?';
      params.push(hour);
    }

    if (search) {
      query +=
        ' AND (appliance_proxy LIKE ? OR timestamp LIKE ?)';

      params.push(
        `%${search}%`,
        `%${search}%`
      );
    }

    const countQuery =
      query.replace(
        'SELECT *',
        'SELECT COUNT(*) as total'
      );

    const totalRow =
      db.prepare(countQuery).get(...params) as {
        total: number;
      };

    const total =
      totalRow ? totalRow.total : 0;

    query +=
      ' ORDER BY timestamp DESC, hour ASC LIMIT ? OFFSET ?';

    params.push(
      limit,
      offset
    );

    const readings =
      db.prepare(query).all(...params);

    res.json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      readings
    });
  }
);

// =========================================================
// Sample CSV Download
// =========================================================

router.get(
  '/smart-meter/sample-csv',
  (req: Request, res: Response) => {
    const sampleCsv = `timestamp,customer_id,power_kw,consumption_kwh,voltage_v,current_a,appliance_proxy
2026-09-11T18:00:00Z,CUST-1001,3.80,3.80,230.5,16.48,AC 1.5-ton + Living Lighting
2026-09-11T19:00:00Z,CUST-1001,5.00,5.00,229.2,21.81,AC + EV Plug-in Ramp
2026-09-11T20:00:00Z,CUST-1001,5.40,5.40,228.4,23.64,Peak Overlap: AC + EV + Cooktop
2026-09-11T21:00:00Z,CUST-1001,4.10,4.10,230.1,17.81,AC Bedroom + Entertainment
2026-09-11T22:00:00Z,CUST-1001,3.00,3.00,231.2,12.97,Baseload + AC Eco Mode
`;

    res.setHeader(
      'Content-Type',
      'text/csv'
    );

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="smart_meter_sample_peakguard.csv"'
    );

    res.send(sampleCsv);
  }
);

// =========================================================
// CSV Upload
// =========================================================

router.post(
  '/smart-meter/upload',
  upload.single('file'),
  (req: Request, res: Response) => {
    try {
      let rowsToInsert: any[] = [];

      if (req.file) {
        const fileContent =
          fs.readFileSync(
            req.file.path,
            'utf8'
          );

        fs.unlinkSync(req.file.path);

        const lines =
          fileContent
            .split(/\r?\n/)
            .filter(
              line =>
                line.trim().length > 0
            );

        if (lines.length <= 1) {
          return res.status(400).json({
            success: false,
            error:
              'CSV file contains no data rows.'
          });
        }

        const headers =
          lines[0]
            .split(',')
            .map(h =>
              h
                .trim()
                .toLowerCase()
                .replace(/["']/g, '')
            );

        const timeIdx =
          headers.findIndex(
            h =>
              h.includes('timestamp') ||
              h.includes('time') ||
              h.includes('date')
          );

        const custIdx =
          headers.findIndex(
            h =>
              h.includes('customer') ||
              h.includes('cust')
          );

        const powerIdx =
          headers.findIndex(
            h =>
              h.includes('power') ||
              h.includes('kw')
          );

        const energyIdx =
          headers.findIndex(
            h =>
              h.includes('consumption') ||
              h.includes('kwh') ||
              h.includes('energy')
          );

        const voltIdx =
          headers.findIndex(
            h =>
              h.includes('volt')
          );

        const currIdx =
          headers.findIndex(
            h =>
              h.includes('curr')
          );

        const appIdx =
          headers.findIndex(
            h =>
              h.includes('appliance') ||
              h.includes('load')
          );

        for (
          let i = 1;
          i < lines.length;
          i++
        ) {
          const cols =
            lines[i]
              .split(',')
              .map(c =>
                c
                  .trim()
                  .replace(/["']/g, '')
              );

          if (cols.length < 3) {
            continue;
          }

          const timestamp =
            timeIdx !== -1 &&
            cols[timeIdx]
              ? cols[timeIdx]
              : new Date().toISOString();

          const customerId =
            custIdx !== -1 &&
            cols[custIdx]
              ? cols[custIdx]
              : 'CUST-1001';

          const power =
            powerIdx !== -1
              ? parseFloat(cols[powerIdx]) || 1.5
              : 1.5;

          const energy =
            energyIdx !== -1
              ? parseFloat(cols[energyIdx]) || power
              : power;

          const voltage =
            voltIdx !== -1
              ? parseFloat(cols[voltIdx]) || 230
              : 230;

          const current =
            currIdx !== -1
              ? parseFloat(cols[currIdx]) ||
                (power * 1000) / voltage
              : (power * 1000) / voltage;

          const appliance =
            appIdx !== -1
              ? cols[appIdx]
              : 'Uploaded meter reading';

          const parsedDate =
            new Date(timestamp);

          const dateStr =
            !isNaN(parsedDate.getTime())
              ? parsedDate
                  .toISOString()
                  .split('T')[0]
              : '2026-09-11';

          const hour =
            !isNaN(parsedDate.getTime())
              ? parsedDate.getHours()
              : 20;

          rowsToInsert.push({
            customerId,
            timestamp,
            dateStr,
            hour,
            power,
            energy,
            voltage,
            current,
            appliance
          });
        }
      } else if (
        req.body &&
        req.body.readings
      ) {
        rowsToInsert =
          req.body.readings;
      }

      if (
        rowsToInsert.length === 0
      ) {
        return res.status(400).json({
          success: false,
          error:
            'No valid smart meter readings parsed.'
        });
      }

      const insertStmt =
        db.prepare(`
          INSERT INTO smart_meter_readings (
            customer_id,
            timestamp,
            date_str,
            hour,
            power_kw,
            energy_kwh,
            voltage_v,
            current_a,
            appliance_proxy,
            is_simulated
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

      for (
        const r of rowsToInsert
      ) {
        insertStmt.run(
          r.customerId || 'CUST-1001',
          r.timestamp,
          r.dateStr || '2026-09-11',
          r.hour !== undefined
            ? r.hour
            : 20,
          r.power || 1.5,
          r.energy || 1.5,
          r.voltage || 230,
          r.current || 6.5,
          r.appliance ||
            'Uploaded reading',
          0
        );
      }

      res.json({
        success: true,
        message:
          `Successfully imported ${rowsToInsert.length} smart meter readings.`,
        recordsImported:
          rowsToInsert.length
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }
);

// =========================================================
// 3. Hadoop / HDFS Data Processing
// =========================================================

// Hadoop / HDFS Status

router.get(
  '/hadoop/status',
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const status =
        await HadoopService.checkHadoopStatus();

      res.json(status);
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }
);

// =========================================================
// Hadoop / HDFS Smart Meter Readings
// =========================================================

router.get(
  '/hadoop/readings/:customerId',
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const customerId =
        req.params.customerId ||
        'CUST-1001';

      const page =
        Number(req.query.page) || 1;

      const limit =
        Number(req.query.limit) || 25;

      const result =
        await HadoopService.getReadings(
          customerId,
          page,
          limit
        );

      res.json({
        success: true,
        ...result
      });
    } catch (err: any) {
      console.error(
        'Hadoop readings error:',
        err
      );

      res.status(500).json({
        success: false,
        error:
          err?.message ||
          'Unable to read smart-meter readings from HDFS.'
      });
    }
  }
);

// =========================================================
// Hadoop / HDFS Preprocessing Summary
// =========================================================

router.get(
  '/hadoop/preprocessing/:customerId',
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const customerId =
        req.params.customerId ||
        'CUST-1001';

      const summary =
        await HadoopService.getDatasetSummary(
          customerId
        );

      res.json({
        success: true,
        summary
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }
);

// =========================================================
// Hadoop / HDFS Preprocessing
// =========================================================

router.post(
  '/hadoop/preprocess',
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const customerId =
        req.body.customerId ||
        'CUST-1001';

      const summary =
        await HadoopService.runPreprocessing(
          customerId
        );

      res.json({
        success: true,
        summary,
        message:
          'Hadoop preprocessing completed successfully.'
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }
);

// =========================================================
// 4. Consumption Behaviour Analysis
// =========================================================

router.get(
  '/consumption/analysis',
  (req: Request, res: Response) => {
    const customerId =
      (req.query.customerId as string) ||
      'CUST-1001';

    const dateStr =
      (req.query.date as string) ||
      '2026-09-11';

    const analysis =
      ConsumptionService.getAnalysis(
        customerId,
        dateStr
      );

    res.json({
      success: true,
      analysis
    });
  }
);

// =========================================================
// 5. Flexibility Profile / Fingerprint
// =========================================================

router.get(
  '/flexibility/:customerId',
  (req: Request, res: Response) => {
    const customerId =
      req.params.customerId ||
      'CUST-1001';

    const fingerprint =
      FlexibilityService.getFingerprint(
        customerId
      );

    res.json({
      success: true,
      fingerprint
    });
  }
);

router.post(
  '/flexibility/profile',
  (req: Request, res: Response) => {
    const customerId =
      req.body.customerId ||
      'CUST-1001';

    const fingerprint =
      FlexibilityService.getFingerprint(
        customerId
      );

    res.json({
      success: true,
      fingerprint
    });
  }
);

// =========================================================
// 6. Forecasting
// =========================================================

router.get(
  '/forecast/:customerId',
  async (
    req: Request,
    res: Response
  ) => {
    const customerId =
      req.params.customerId ||
      'CUST-1001';

    const forecastDate =
      (req.query.date as string) ||
      '2026-09-11';

    const forecast =
      await ForecastService.getForecast(
        customerId,
        forecastDate
      );

    res.json({
      success: true,
      forecast
    });
  }
);

router.post(
  '/forecast',
  async (
    req: Request,
    res: Response
  ) => {
    const customerId =
      req.body.customerId ||
      'CUST-1001';

    const forecastDate =
      req.body.date ||
      '2026-09-11';

    const forecast =
      await ForecastService.getForecast(
        customerId,
        forecastDate
      );

    res.json({
      success: true,
      forecast
    });
  }
);

// =========================================================
// 7. Peak Risk & Causes
// =========================================================

router.get(
  '/peak-risk/:customerId',
  (req: Request, res: Response) => {
    const customerId =
      req.params.customerId ||
      'CUST-1001';

    const targetDate =
      (req.query.date as string) ||
      '2026-09-11';

    const analysis =
      RiskService.getPeakRiskAnalysis(
        customerId,
        targetDate
      );

    res.json({
      success: true,
      analysis
    });
  }
);

router.post(
  '/peak-risk',
  (req: Request, res: Response) => {
    const customerId =
      req.body.customerId ||
      'CUST-1001';

    const targetDate =
      req.body.targetDate ||
      '2026-09-11';

    const analysis =
      RiskService.getPeakRiskAnalysis(
        customerId,
        targetDate
      );

    res.json({
      success: true,
      analysis
    });
  }
);

router.get(
  '/peak-risk/:customerId/causes',
  (req: Request, res: Response) => {
    const customerId =
      req.params.customerId ||
      'CUST-1001';

    const causes =
      RiskService.getRiskCauses(
        customerId
      );

    res.json({
      success: true,
      causes
    });
  }
);

// =========================================================
// 8. Simulation & Scenarios
// =========================================================

router.post(
  '/simulation',
  (req: Request, res: Response) => {
    const simulation =
      SimulationService.simulateShift(
        req.body
      );

    res.json({
      success: true,
      simulation
    });
  }
);

router.get(
  '/simulation/presets/:customerId',
  (req: Request, res: Response) => {
    const customerId =
      req.params.customerId ||
      'CUST-1001';

    const presets =
      SimulationService.getPresetScenarios(
        customerId
      );

    res.json({
      success: true,
      presets
    });
  }
);

router.post(
  '/load-transfer/analyze',
  (req: Request, res: Response) => {
    const simulation =
      SimulationService.simulateShift(
        req.body
      );

    res.json({
      success: true,
      loadTransfer: {
        sourceHour:
          simulation.sourceHour,

        targetHour:
          simulation.targetHour,

        transferredKw:
          simulation.loadTransferredKw,

        destinationBaselineKw:
          simulation.destinationBaselineKw,

        destinationNewKw:
          simulation.destinationNewKw,

        summary:
          `Approximately ${simulation.loadTransferredKw} kW load transferred from ${simulation.sourceHour}:00 to ${simulation.targetHour}:00.`
      }
    });
  }
);

router.post(
  '/rebound/check',
  (req: Request, res: Response) => {
    const simulation =
      SimulationService.simulateShift(
        req.body
      );

    res.json({
      success: true,
      reboundCheck: {
        reboundDetected:
          simulation.reboundDetected,

        status:
          simulation.status,

        message:
          simulation.reboundMessage,

        reboundRiskPct:
          simulation.reboundRiskPct,

        safePeakScore:
          simulation.safePeakScore
      }
    });
  }
);

// =========================================================
// 9. Recommendations
// =========================================================

router.get(
  '/recommendation',
  (req: Request, res: Response) => {
    const customerId =
      (req.query.customerId as string) ||
      'CUST-1001';

    const recommendation =
      SimulationService.getTopRecommendation(
        customerId
      );

    res.json({
      success: true,
      recommendation
    });
  }
);

router.post(
  '/recommendation',
  (req: Request, res: Response) => {
    const customerId =
      req.body.customerId ||
      'CUST-1001';

    const recommendation =
      SimulationService.getTopRecommendation(
        customerId
      );

    res.json({
      success: true,
      recommendation
    });
  }
);

router.post(
  '/recommendation/action',
  (req: Request, res: Response) => {
    const {
      recommendationId,
      action
    } = req.body;

    const status =
      action === 'ACCEPT'
        ? 'ACCEPTED'
        : 'REJECTED';

    const result =
      SimulationService.updateRecommendationStatus(
        recommendationId || 1,
        status
      );

    res.json({
      success: true,
      result
    });
  }
);

// =========================================================
// 10. Actual Results
// =========================================================

router.get(
  '/actual-result',
  (req: Request, res: Response) => {
    const customerId =
      (req.query.customerId as string) ||
      'CUST-1001';

    const actualResult =
      LearningService.getActualVsPredicted(
        customerId
      );

    res.json({
      success: true,
      actualResult
    });
  }
);

router.post(
  '/actual-result',
  (req: Request, res: Response) => {
    const customerId =
      req.body.customerId ||
      'CUST-1001';

    const actualResult =
      LearningService.getActualVsPredicted(
        customerId
      );

    res.json({
      success: true,
      actualResult
    });
  }
);

// =========================================================
// 11. Customer Feedback & Feedback-Driven Profile Adaptation
// =========================================================

router.post(
  '/feedback',
  (req: Request, res: Response) => {
    const result =
      LearningService.submitFeedback(
        req.body
      );

    res.json(result);
  }
);

// =========================================================
// 12. Historical Audit
// =========================================================

router.get(
  '/history/:customerId',
  (req: Request, res: Response) => {
    const customerId =
      req.params.customerId ||
      'CUST-1001';

    const history =
      LearningService.getPeakRiskHistory(
        customerId
      );

    res.json({
      success: true,
      history
    });
  }
);

// =========================================================
// 13. Admin Research View & Metrics
// =========================================================

router.get(
  '/admin/metrics',
  (req: Request, res: Response) => {
    const metrics =
      LearningService.getAdminMetrics();

    res.json({
      success: true,
      metrics
    });
  }
);

// =========================================================
// 14. Reset / Re-seed Database
// =========================================================

router.post(
  '/seed',
  (req: Request, res: Response) => {
    seedDatabase();

    res.json({
      success: true,
      message:
        'Sample dataset re-seeded successfully.'
    });
  }
);