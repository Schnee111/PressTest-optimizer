import type { OptimizationResult as ResultType, ResourceCapacity, SampleType } from "../types";
import { formatMinutes, formatNumber } from "../lib/formatter";

type OptimizationResultProps = {
  samples: SampleType[];
  capacity: ResourceCapacity;
  result: ResultType | null;
  isOutdated: boolean;
};

export function OptimizationResult({ samples, capacity, result, isOutdated }: OptimizationResultProps) {
  if (!result) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-field p-6 text-center">
        <p className="text-base font-semibold text-ink">Belum ada hasil optimasi.</p>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-steel">
          Lengkapi data sampel dan kapasitas, lalu klik Jalankan Optimasi.
        </p>
      </div>
    );
  }

  const recommendation = samples
    .filter((sample) => (result.quantities[sample.id] ?? 0) > 0)
    .map((sample) => `${result.quantities[sample.id] ?? 0} sampel ${sample.name}`)
    .join(", ");

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">Jadwal Integer Praktis</p>
          <p className="mt-1 text-sm text-steel">
            Rekomendasi: {recommendation || "tidak ada sampel yang dijadwalkan"}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOutdated && (
            <span className="inline-flex w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-caution">
              Hasil perlu diperbarui
            </span>
          )}
          <span className="inline-flex w-fit rounded-full bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">
            {result.feasible ? "Feasible" : "No Feasible Solution"}
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-md border border-line">
          <div className="border-b border-line bg-field px-4 py-3 text-sm font-semibold text-steel">Rekomendasi Jumlah</div>
          <div className="divide-y divide-line">
            {samples.map((sample) => (
              <div key={sample.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="min-w-0 break-words pr-4 font-medium text-ink">{sample.name}</span>
                <span className="shrink-0 rounded bg-ink px-2.5 py-1 font-semibold tabular-nums text-white">
                  {formatNumber(result.quantities[sample.id] ?? 0)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric label="Skor Prioritas Total" value={formatNumber(result.totalScore)} />
            <Metric label="Total Sampel" value={formatNumber(result.totalSamples)} />
            <Metric label="Bottleneck" value={result.bottleneck} />
            <Metric label="Status Feasible" value={result.feasible ? "Feasible" : "Tidak feasible"} />
          </div>
          <div className="rounded-md border border-line bg-field p-4">
            <p className="text-sm font-semibold text-ink">Detail penggunaan resource</p>
            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <ResourceUse label="Mesin Press" used={result.usedMachine} remaining={result.remainingMachine} capacity={capacity.machineMinutes} />
              <ResourceUse label="Operator" used={result.usedOperator} remaining={result.remainingOperator} capacity={capacity.operatorMinutes} />
              <ResourceUse label="Pelaporan" used={result.usedReport} remaining={result.remainingReport} capacity={capacity.reportMinutes} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResourceUse({ label, used, remaining, capacity }: { label: string; used: number; remaining: number; capacity: number }) {
  return (
    <div>
      <p className="font-semibold text-steel">{label}</p>
      <p className="mt-1 font-semibold tabular-nums text-ink">{formatMinutes(used)}</p>
      <p className="mt-1 text-xs text-steel">Sisa {formatMinutes(remaining)} dari {formatMinutes(capacity)}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-field p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
      <p className="mt-2 break-words text-base font-semibold tabular-nums text-ink">{value}</p>
    </div>
  );
}
