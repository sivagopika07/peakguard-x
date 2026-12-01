import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const HDFS_COMMAND = 'wsl /usr/local/hadoop/bin/hdfs';

const HDFS_RAW_PATH =
  '/peakguardx/raw/smart_meter/PeakGuardX_Smart_Meter_Dataset.csv';

const HDFS_PROCESSED_PATH =
  '/peakguardx/processed/smart_meter';

export interface HadoopPreprocessingSummary {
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

export interface HadoopReading {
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
}

export class HadoopService {

  /**
   * Check whether Hadoop/HDFS is available.
   */
  static async checkHadoopStatus(): Promise<{
    success: boolean;
    hdfsAvailable: boolean;
    rawDatasetExists: boolean;
    message: string;
  }> {
    try {
      await execAsync(`${HDFS_COMMAND} version`);

      await execAsync(
        `${HDFS_COMMAND} dfs -test -e "${HDFS_RAW_PATH}"`
      );

      return {
        success: true,
        hdfsAvailable: true,
        rawDatasetExists: true,
        message:
          'Hadoop and HDFS are available and the PeakGuard-X dataset exists.'
      };
    } catch (error: any) {
      console.error('Hadoop status error:', error);

      return {
        success: false,
        hdfsAvailable: false,
        rawDatasetExists: false,
        message:
          error?.message ||
          'Hadoop/HDFS is not available from the Node.js backend.'
      };
    }
  }

  /**
   * Read the raw CSV directly from HDFS.
   *
   * Hadoop/HDFS remains the source of truth
   * for the smart-meter dataset.
   */
  static async readRawDataset(): Promise<string> {
    try {
      const { stdout } = await execAsync(
        `${HDFS_COMMAND} dfs -cat "${HDFS_RAW_PATH}"`,
        {
          maxBuffer: 20 * 1024 * 1024
        }
      );

      return stdout;
    } catch (error: any) {
      console.error(
        'Unable to read dataset from HDFS:',
        error
      );

      throw new Error(
        `Unable to read PeakGuard-X dataset from HDFS: ${
          error?.message || 'Unknown Hadoop error'
        }`
      );
    }
  }

  /**
   * Read smart-meter readings directly from HDFS.
   *
   * Supports:
   * - Customer filtering
   * - Pagination
   * - Numeric conversion
   *
   * This endpoint is used by the React preprocessing table.
   */
  static async getReadings(
    customerId: string,
    page: number = 1,
    limit: number = 25
  ): Promise<{
    readings: HadoopReading[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const csv = await this.readRawDataset();

    const lines = csv
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      throw new Error(
        'The HDFS dataset does not contain any data rows.'
      );
    }

    const headers = this.parseCsvLine(lines[0]);

    const headerIndex = new Map<string, number>();

    headers.forEach((header, index) => {
      headerIndex.set(
        header.trim().toLowerCase(),
        index
      );
    });

    const requiredColumns = [
      'customer_id',
      'date',
      'day',
      'weekday',
      'hour',
      'timestamp',
      'base_load_kw',
      'ev_load_kw',
      'hvac_load_kw',
      'water_heater_kw',
      'washing_machine_kw',
      'flexible_load_kw',
      'total_load_kw',
      'feeder_capacity_kw',
      'tou_period',
      'peak_flag',
      'daily_peak_kw',
      'daily_peak_hour',
      'next_hour_load_kw'
    ];

    for (const column of requiredColumns) {
      if (!headerIndex.has(column)) {
        throw new Error(
          `Required dataset column "${column}" was not found.`
        );
      }
    }

    const getValue = (
      row: string[],
      column: string
    ): string => {
      const index = headerIndex.get(column);

      if (index === undefined) {
        return '';
      }

      return row[index]?.trim() ?? '';
    };

    const toNumberOrNull = (
      value: string
    ): number | null => {
      if (value === '') {
        return null;
      }

      const number = Number(value);

      return Number.isFinite(number)
        ? number
        : null;
    };

    const records: HadoopReading[] = [];

    for (let i = 1; i < lines.length; i++) {
      const row = this.parseCsvLine(lines[i]);

      if (row.length !== headers.length) {
        continue;
      }

      const rowCustomerId =
        getValue(row, 'customer_id');

      if (rowCustomerId !== customerId) {
        continue;
      }

      const reading: HadoopReading = {
        customer_id: rowCustomerId,

        date: getValue(row, 'date'),

        day: getValue(row, 'day'),

        weekday: getValue(row, 'weekday'),

        hour:
          toNumberOrNull(
            getValue(row, 'hour')
          ) ?? 0,

        timestamp:
          getValue(row, 'timestamp'),

        base_load_kw:
          toNumberOrNull(
            getValue(row, 'base_load_kw')
          ),

        ev_load_kw:
          toNumberOrNull(
            getValue(row, 'ev_load_kw')
          ),

        hvac_load_kw:
          toNumberOrNull(
            getValue(row, 'hvac_load_kw')
          ),

        water_heater_kw:
          toNumberOrNull(
            getValue(row, 'water_heater_kw')
          ),

        washing_machine_kw:
          toNumberOrNull(
            getValue(row, 'washing_machine_kw')
          ),

        flexible_load_kw:
          toNumberOrNull(
            getValue(row, 'flexible_load_kw')
          ),

        total_load_kw:
          toNumberOrNull(
            getValue(row, 'total_load_kw')
          ),

        feeder_capacity_kw:
          toNumberOrNull(
            getValue(row, 'feeder_capacity_kw')
          ),

        tou_period:
          getValue(row, 'tou_period'),

        peak_flag:
          toNumberOrNull(
            getValue(row, 'peak_flag')
          ),

        daily_peak_kw:
          toNumberOrNull(
            getValue(row, 'daily_peak_kw')
          ),

        daily_peak_hour:
          toNumberOrNull(
            getValue(row, 'daily_peak_hour')
          ),

        next_hour_load_kw:
          toNumberOrNull(
            getValue(row, 'next_hour_load_kw')
          )
      };

      records.push(reading);
    }

    const safePage = Math.max(
      Number(page) || 1,
      1
    );

    const safeLimit = Math.min(
      Math.max(Number(limit) || 25, 1),
      100
    );

    const total = records.length;

    const totalPages =
      total === 0
        ? 0
        : Math.ceil(total / safeLimit);

    const startIndex =
      (safePage - 1) * safeLimit;

    const paginatedRecords =
      records.slice(
        startIndex,
        startIndex + safeLimit
      );

    return {
      readings: paginatedRecords,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages
    };
  }

  /**
   * Perform the first-stage Hadoop-side dataset validation.
   *
   * This reads the actual CSV stored in HDFS and calculates
   * basic preprocessing/QA metrics.
   */
  static async getDatasetSummary(
    customerId: string
  ): Promise<HadoopPreprocessingSummary> {

    const csv = await this.readRawDataset();

    const lines = csv
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      throw new Error(
        'The HDFS dataset does not contain any data rows.'
      );
    }

    const headers =
      this.parseCsvLine(lines[0]);

    const index =
      new Map<string, number>();

    headers.forEach((header, i) => {
      index.set(
        header.trim().toLowerCase(),
        i
      );
    });

    const customerIdx =
      this.requiredColumn(
        index,
        'customer_id'
      );

    const timestampIdx =
      this.requiredColumn(
        index,
        'timestamp'
      );

    const totalLoadIdx =
      this.requiredColumn(
        index,
        'total_load_kw'
      );

    const missingValueColumns = [
      'base_load_kw',
      'ev_load_kw',
      'hvac_load_kw',
      'water_heater_kw',
      'washing_machine_kw',
      'flexible_load_kw',
      'total_load_kw',
      'feeder_capacity_kw',
      'tou_period',
      'daily_peak_kw',
      'daily_peak_hour',
      'next_hour_load_kw'
    ];

    const missingColumnIndexes =
      missingValueColumns
        .map(column => ({
          column,
          index: index.get(column)
        }))
        .filter(
          item =>
            item.index !== undefined
        ) as {
          column: string;
          index: number;
        }[];

    const records: string[][] = [];

    let missingValues = 0;
    let invalidRecords = 0;

    for (
      let i = 1;
      i < lines.length;
      i++
    ) {
      const row =
        this.parseCsvLine(lines[i]);

      if (
        row.length !== headers.length
      ) {
        invalidRecords++;
        continue;
      }

      const rowCustomerId =
        row[customerIdx];

      if (
        rowCustomerId !== customerId
      ) {
        continue;
      }

      records.push(row);

      for (
        const item of missingColumnIndexes
      ) {
        if (
          row[item.index] === undefined ||
          row[item.index] === null ||
          row[item.index].trim() === ''
        ) {
          missingValues++;
        }
      }

      const totalLoad =
        Number(row[totalLoadIdx]);

      if (
        !Number.isFinite(totalLoad)
      ) {
        invalidRecords++;
      }
    }

    const timestamps =
      records.map(
        row => row[timestampIdx]
      );

    const timestampCounts =
      new Map<string, number>();

    for (
      const timestamp of timestamps
    ) {
      timestampCounts.set(
        timestamp,
        (timestampCounts.get(timestamp) || 0) + 1
      );
    }

    let duplicateRecords = 0;

    for (
      const count of timestampCounts.values()
    ) {
      if (count > 1) {
        duplicateRecords +=
          count - 1;
      }
    }

    const totalLoads =
      records
        .map(
          row =>
            Number(row[totalLoadIdx])
        )
        .filter(
          value =>
            Number.isFinite(value)
        )
        .sort(
          (a, b) => a - b
        );

    const outlierResult =
      this.detectIqrOutliers(
        totalLoads
      );

    const validRecords =
      Math.max(
        records.length -
          invalidRecords -
          duplicateRecords,
        0
      );

    const totalPossibleValues =
      records.length *
      missingColumnIndexes.length;

    const completenessPct =
      totalPossibleValues > 0
        ? (
            (
              totalPossibleValues -
              missingValues
            ) /
            totalPossibleValues
          ) *
          100
        : 100;

    const dataQualityPct =
      Number(
        Math.max(
          0,
          Math.min(
            100,
            completenessPct
          )
        ).toFixed(2)
      );

    return {
      customerId,

      totalRecords:
        records.length,

      validRecords,

      missingValues,

      duplicateRecords,

      invalidRecords,

      outliersDetected:
        outlierResult.count,

      dataQualityPct,

      isPreprocessed:
        false,

      source:
        HDFS_RAW_PATH,

      processedPath:
        HDFS_PROCESSED_PATH,

      actionsPerformed: [
        `Read ${records.length} records from HDFS`,
        'Validated required dataset columns',
        `Checked ${records.length} timestamps for duplicates`,
        'Checked total_load_kw using IQR outlier detection',
        `Calculated dataset completeness: ${dataQualityPct}%`
      ]
    };
  }

  /**
   * Run the Hadoop preprocessing workflow.
   *
   * Current stage:
   * - Reads and validates the HDFS dataset
   * - Creates the processed HDFS directory
   * - Copies the verified source dataset into it
   *
   * Actual MapReduce transformation will be added later.
   */
  static async runPreprocessing(
    customerId: string
  ): Promise<HadoopPreprocessingSummary> {

    const summary =
      await this.getDatasetSummary(
        customerId
      );

    await execAsync(
      `${HDFS_COMMAND} dfs -mkdir -p "${HDFS_PROCESSED_PATH}"`
    );

    const processedFile =
      `${HDFS_PROCESSED_PATH}/PeakGuardX_Smart_Meter_Dataset_processed.csv`;

    await execAsync(
      `${HDFS_COMMAND} dfs -put -f "${HDFS_RAW_PATH}" "${processedFile}"`
    );

    return {
      ...summary,

      isPreprocessed:
        true,

      processedPath:
        processedFile,

      actionsPerformed: [
        ...summary.actionsPerformed,
        'Created Hadoop processed-data directory',
        'Stored validated dataset in HDFS processed area'
      ]
    };
  }

  /**
   * Simple CSV parser for this dataset.
   *
   * Supports quoted values and commas
   * inside quoted values.
   */
  private static parseCsvLine(
    line: string
  ): string[] {

    const result: string[] = [];

    let current = '';

    let insideQuotes = false;

    for (
      let i = 0;
      i < line.length;
      i++
    ) {
      const char = line[i];

      if (char === '"') {

        if (
          insideQuotes &&
          line[i + 1] === '"'
        ) {
          current += '"';
          i++;
        } else {
          insideQuotes =
            !insideQuotes;
        }

      } else if (
        char === ',' &&
        !insideQuotes
      ) {

        result.push(
          current.trim()
        );

        current = '';

      } else {

        current += char;
      }
    }

    result.push(
      current.trim()
    );

    return result;
  }

  /**
   * Find a required dataset column.
   */
  private static requiredColumn(
    index: Map<string, number>,
    column: string
  ): number {

    const value =
      index.get(column);

    if (
      value === undefined
    ) {
      throw new Error(
        `Required dataset column "${column}" was not found.`
      );
    }

    return value;
  }

  /**
   * Detect outliers using the standard IQR rule.
   */
  private static detectIqrOutliers(
    values: number[]
  ): {
    count: number;
    lowerBound: number;
    upperBound: number;
  } {

    if (values.length < 4) {
      return {
        count: 0,
        lowerBound: -Infinity,
        upperBound: Infinity
      };
    }

    const q1 =
      this.percentile(
        values,
        25
      );

    const q3 =
      this.percentile(
        values,
        75
      );

    const iqr =
      q3 - q1;

    const lowerBound =
      q1 - 1.5 * iqr;

    const upperBound =
      q3 + 1.5 * iqr;

    const count =
      values.filter(
        value =>
          value < lowerBound ||
          value > upperBound
      ).length;

    return {
      count,
      lowerBound,
      upperBound
    };
  }

  /**
   * Calculate percentile from sorted values.
   */
  private static percentile(
    sortedValues: number[],
    percentile: number
  ): number {

    if (
      sortedValues.length === 0
    ) {
      return 0;
    }

    const position =
      (sortedValues.length - 1) *
      (percentile / 100);

    const lower =
      Math.floor(position);

    const upper =
      Math.ceil(position);

    if (
      lower === upper
    ) {
      return sortedValues[lower];
    }

    const weight =
      position - lower;

    return (
      sortedValues[lower] *
        (1 - weight) +
      sortedValues[upper] *
        weight
    );
  }
}