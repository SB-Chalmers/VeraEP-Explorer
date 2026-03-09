# VeraEP Explorer

Interactive dashboard for exploring EnergyPlus simulation results produced by [VeraEP](https://github.com/SB-Chalmers/VeraEP), a batched Latin Hypercube Sampling study pipeline on the Vera HPC cluster at C3SE, Chalmers.

Upload a DuckDB dataset exported by VeraEP's consolidation phase and interactively explore runs, parameters, KPIs, and hourly heating data.

## Features

- **Explore Runs** — sortable, paginated runs table with inline row expansion showing parameters, KPIs, and hourly timeseries
- **Summary KPIs** — cross-run aggregate cards (mean/min/max annual heating, peak heating, active hours, success rate)
- **Parallel Coordinates** — multi-axis plot with brush filtering, axis selection, and color-by dimension
- **Scatter Plot** — configurable X/Y axes for parameter-KPI correlation
- **Histograms** — output and parameter distributions with min/mean/max stats
- **Hourly Timeseries** — per-zone heating profiles with togglable legends, zoom, and scroll
- **Drag & Drop Upload** — upload `.duckdb` files directly in the browser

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

Open [http://localhost:3000](http://localhost:3000) and upload a DuckDB file from a VeraEP study.

## Related

- [VeraEP](https://github.com/SB-Chalmers/VeraEP) — the upstream HPC simulation pipeline that produces the datasets explored here

## License

MIT
