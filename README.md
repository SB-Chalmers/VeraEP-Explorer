# VeraEP Explorer

![Next.js](https://img.shields.io/badge/Next.js-15-000000)
![React](https://img.shields.io/badge/React-19-61DAFB)
![DuckDB](https://img.shields.io/badge/DuckDB-1.1-FFF000)
![ECharts](https://img.shields.io/badge/ECharts-5.5-AA344D)
![License](https://img.shields.io/badge/license-MIT-green)

Interactive dashboard for exploring EnergyPlus simulation results produced by [VeraEP](https://github.com/SB-Chalmers/VeraEP), a batched Latin Hypercube Sampling study pipeline on the [Vera HPC cluster](https://www.c3se.chalmers.se/about/Vera/) at C3SE, Chalmers University of Technology.

Upload a `.duckdb` dataset exported by VeraEP's consolidation phase and interactively explore runs, parameters, KPIs, and hourly zone-level heating data.

## About This Project

**Project Context**

This work is part of the research project [Renovation strategy support for building portfolios from a life cycle perspective based on machine learning](https://research.chalmers.se/en/project/12229).

**Contributors**

- **Sanjay Somanath** <sanjay.somanath@chalmers.se> — Pipeline development and implementation
- **Daniele Borraccino** <borraccino1@phd.poliba.it> — Original parametric IDF functions
- **Alexander Hollberg** <alexander.hollberg@chalmers.se> — Project supervision and funding (Chalmers)

**Acknowledgements**

We thank **Francesco Fiorito** (<francesco.fiorito@poliba.it>, Politecnico di Bari) for co-supervision and guidance.

**Institutions**

- Division of Sustainable Built Environments, Chalmers University of Technology, Sweden
- Politecnico di Bari, Italy

**Funding**

This research is funded by the Swedish Energy Agency.

- **Project ID**: P2024-04053
- **Funding Period**: 2025–2027

## Features

- **Explore Runs** — sortable, paginated runs table with inline row expansion showing parameters, KPIs, and hourly timeseries per run
- **Summary KPIs** — cross-run aggregate cards: mean/min/max annual heating, peak heating, active hours, success rate
- **Parallel Coordinates** — multi-axis plot with brush filtering, axis selection, color-by dimension, and hide-inactive toggle
- **Scatter Plot** — configurable X/Y axes for parameter–KPI correlation analysis
- **Histograms** — output and parameter distributions with min/mean/max stats
- **Hourly Timeseries** — per-zone heating profiles with togglable legends, zoom, and scroll
- **Drag & Drop Upload** — upload `.duckdb` files directly in the browser

## How It Fits Together

```
┌─────────────────────────────────────┐
│  VeraEP (HPC pipeline on Vera)      │
│  github.com/SB-Chalmers/VeraEP      │
│                                     │
│  1. Generate LHS samples            │
│  2. Run EnergyPlus simulations      │
│  3. Consolidate → .duckdb           │
└──────────────┬──────────────────────┘
               │  upload .duckdb
               ▼
┌─────────────────────────────────────┐
│  VeraEP Explorer (this project)     │
│                                     │
│  • Browse & filter runs             │
│  • Inspect parameters & KPIs        │
│  • Visualize hourly heating data    │
│  • Analyze distributions & trends   │
└─────────────────────────────────────┘
```

VeraEP runs batched EnergyPlus simulations on SLURM and consolidates the outputs into a single DuckDB file containing runs, parameters, KPIs, zone catalogs, and hourly sparse heating data. This project reads that file and provides an interactive UI for exploration and analysis.

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [DuckDB](https://duckdb.org/) (embedded, read-only)
- [ECharts](https://echarts.apache.org/)
- [TanStack Table](https://tanstack.com/table) + [React Query](https://tanstack.com/query)
- [Tailwind CSS](https://tailwindcss.com/)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and upload a `.duckdb` file from a VeraEP study.

### Expected DuckDB Schema

The uploaded database should contain these tables (produced by VeraEP's consolidation phase):

| Table | Description |
|---|---|
| `manifest` | Study metadata: run count, zone count, calendar hours, sparsity |
| `runs` | One row per simulation with parameter values and run status |
| `run_stats` | Derived KPIs: annual heating, peak heating, non-zero hours |
| `parameter_catalog` | Column metadata with group (`parameter` / `summary_kpi`) and descriptions |
| `zone_catalog` | Zone names, clusters, and heated flag |
| `calendar` | Hourly timestamps for the simulation period |
| `hourly_sparse` | Non-zero hourly heating values per zone per run |

## Project Structure

```
app/
  page.tsx                     # Home: upload + dataset list
  datasets/[id]/
    page.tsx                   # Explore: stats cards + runs table
    aggregates/page.tsx        # Aggregates: parallel coords, scatter, histograms
    runs/[runId]/page.tsx      # Run detail: params, KPIs, hourly chart
  api/
    datasets/                  # REST endpoints for data queries
components/
  runs-table.tsx               # Sortable/paginated table with inline expansion
  run-detail-inline.tsx        # Expandable row: params, KPIs, timeseries
  parallel-coord-chart.tsx     # Parallel coordinates with brush filtering
  scatter-chart.tsx            # Configurable X/Y scatter
  histogram-chart.tsx          # Auto-binned distributions
  timeseries-chart.tsx         # Hourly zone heating profiles
  stats-cards.tsx              # Summary KPI cards
  echart.tsx                   # ECharts wrapper with resize observer
lib/
  db.ts                        # DuckDB connection pool + query helper
  types.ts                     # Shared TypeScript interfaces
```

## Related

- [VeraEP](https://github.com/SB-Chalmers/VeraEP) — the upstream HPC simulation pipeline that produces the datasets explored here

## License

MIT
