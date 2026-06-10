# PressTest Optimizer

PressTest Optimizer is a frontend-only React dashboard for simulating elastomeric bearing pad testing schedules. It helps QC or laboratory planners choose the optimal integer quantity of each sample type under limited mesin press, operator, and pelaporan capacity.

The app is built for an Operations Research academic demonstration. All default data is simulated and should not be treated as real company data.

## Tech Stack

- React
- Vite
- TypeScript
- Tailwind CSS
- Recharts

## Features

- Indonesian guided workflow: Konfigurasi Sampel Pengujian, Kapasitas Sumber Daya, Jalankan Optimasi, Hasil Optimasi, Utilisasi Sumber Daya, Model Matematis, and Analisis Bottleneck Otomatis.
- Compact result summary cards for skor prioritas total, total sampel, bottleneck, and rata-rata utilisasi resource.
- Editable sample configuration table with add/remove row actions.
- Editable resource capacity form with three large minute-based cards.
- Simplex Method solver for the Linear Programming relaxation.
- Integer feasible enumeration optimizer for practical whole-number schedules.
- Compact resource utilization progress bars with bottleneck highlighting.
- Dynamic Linear Programming model display with Simplex result, slack values, and final tableau.
- Indonesian bottleneck analysis text.
- Browser print report with report-focused styling.
- LocalStorage persistence for sample and capacity inputs.
- Last-run result state with outdated-result messaging when inputs change after optimization.
- Reset to simulated default data.

## How To Run

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Workflow Behavior

Editable sample and capacity inputs are stored separately from the last optimization result. The app does not recompute the result on every input change.

The intended workflow is:

1. Konfigurasi sampel pengujian.
2. Set kapasitas sumber daya.
3. Click `Jalankan Optimasi`.
4. Review hasil optimasi, utilisasi, model, and bottleneck analysis.
5. Print the report if needed with `Cetak Laporan`.

Status messages show the current state:

- `Siap dihitung` before the first run.
- `Input berubah - hasil perlu diperbarui` after edits are made to inputs that already have a generated result.
- `Optimasi selesai` after a successful run.

If inputs change after a successful optimization, the previous result remains visible but is marked as outdated until `Jalankan Optimasi` is clicked again.

## Academic Method Summary

The model is presented as a Linear Programming formulation and solved in two complementary ways:

```text
Maximize Z = sum(priorityScore_i * x_i)

Subject to:
sum(machineTime_i * x_i) <= machineMinutes
sum(operatorTime_i * x_i) <= operatorMinutes
sum(reportTime_i * x_i) <= reportMinutes
0 <= x_i <= maxDemand_i
x_i is integer for the practical schedule
```

The Simplex Method is used to solve the Linear Programming relaxation, where the integrality requirement is relaxed and `x_i` may be fractional. This result is useful for Operations Research explanation because it shows objective value, variable values, slack values, iteration summary, and the final tableau.

The practical testing recommendation still uses integer feasible enumeration because real sample quantities must be whole numbers. Every possible quantity from `0` to `maxDemand` is checked for each sample type. The best feasible integer result is selected by:

1. Higher total priority score.
2. Higher total sample count when scores tie.
3. Lower total resource waste when score and sample count tie.

## Default Case Data

| Name | Machine Time | Operator Time | Report Time | Priority Score | Max Demand |
| --- | ---: | ---: | ---: | ---: | ---: |
| Type A | 30 | 20 | 10 | 50 | 8 |
| Type B | 45 | 25 | 15 | 70 | 6 |
| Type C | 60 | 35 | 20 | 90 | 5 |

| Resource | Capacity |
| --- | ---: |
| Mesin Press | 480 |
| Operator | 300 |
| Pelaporan | 160 |

All time units are minutes.

## Data Note

The included sample and capacity values are simulated for academic demonstration only. The application does not connect to real machines, databases, APIs, or company systems.
