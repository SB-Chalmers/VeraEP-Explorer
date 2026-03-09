export interface Manifest {
  schema_version: number;
  created_at_utc: string;
  export_mode: string;
  n_runs: number;
  n_heated_zones: number;
  n_calendar_hours: number;
  n_sparse_rows: number;
  hourly_zero_fraction: number;
  has_timing_data: boolean;
}

export interface Run {
  sim_id: number;
  [key: string]: unknown;
}

export interface Zone {
  zone_id: number;
  zone_name: string;
  cluster: string;
  is_heated: boolean;
}

export interface ParameterInfo {
  column_name: string;
  group_name: string;
  description: string;
}

export interface RunsResponse {
  runs: Run[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HourlySeries {
  timestamps: string[];
  series: Record<string, number[]>;
  zones: Zone[];
}

export interface AggregateStat {
  column_name: string;
  min_val: number;
  max_val: number;
  mean_val: number;
  median_val: number;
  stddev_val: number;
  p5: number;
  p95: number;
}

export interface DistributionBin {
  bin_start: number;
  bin_end: number;
  count: number;
}

export interface SummaryStats {
  total_runs: number;
  ok_runs: number;
  error_runs: number;
  mean_annual_heating_gj: number | null;
  min_annual_heating_gj: number | null;
  max_annual_heating_gj: number | null;
  median_annual_heating_gj: number | null;
  mean_peak_heating_kw: number | null;
  max_peak_heating_kw: number | null;
  mean_nonzero_hours: number | null;
}
