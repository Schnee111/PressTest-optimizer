import type { OptimizationResult } from "../types";
import { formatNumber, formatPercent } from "../lib/formatter";

type SummaryCardsProps = {
  result: OptimizationResult | null;
};

const cards = [
  {
    label: "Skor Prioritas Total",
    value: (result: OptimizationResult | null) => (result ? formatNumber(result.totalScore) : "-"),
    note: "Nilai objektif",
  },
  {
    label: "Total Sampel",
    value: (result: OptimizationResult | null) => (result ? formatNumber(result.totalSamples) : "-"),
    note: "Jumlah terjadwal",
  },
  {
    label: "Bottleneck",
    value: (result: OptimizationResult | null) => result?.bottleneck ?? "-",
    note: "Utilisasi tertinggi",
  },
  {
    label: "Rata-rata Utilisasi Resource",
    value: (result: OptimizationResult | null) => {
      if (!result) return "-";
      const average = (result.machineUtilization + result.operatorUtilization + result.reportUtilization) / 3;
      return formatPercent(average);
    },
    note: "Tiga resource",
  },
];

export function SummaryCards({ result }: SummaryCardsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="min-w-0 rounded-lg border border-line bg-field p-4 print-card">
          <p className="text-xs font-semibold text-steel">{card.label}</p>
          <p className="mt-2 min-h-8 break-words text-xl font-semibold tabular-nums text-ink">{card.value(result)}</p>
          <p className="mt-1 text-xs text-steel">{card.note}</p>
        </article>
      ))}
    </section>
  );
}
