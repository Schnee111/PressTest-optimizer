import type { ResourceCapacity, SampleType, ValidationError } from "../types";
import { formatMinutes } from "../lib/formatter";

type OptimizationStatus = "idle" | "dirty" | "completed";

type OptimizationActionProps = {
  status: OptimizationStatus;
  validationErrors: ValidationError[];
  onOptimize: () => void;
  hasResult: boolean;
  samples: SampleType[];
  capacity: ResourceCapacity;
};

const statusCopy: Record<OptimizationStatus, { label: string; tone: string; detail: string }> = {
  idle: {
    label: "Siap dihitung",
    tone: "border-press/30 bg-blue-50 text-press",
    detail: "Data siap diproses. Jalankan optimasi untuk membuat hasil pertama.",
  },
  dirty: {
    label: "Input berubah",
    tone: "border-caution/30 bg-amber-50 text-caution",
    detail: "Input berubah. Jalankan optimasi ulang agar hasil sesuai data terbaru.",
  },
  completed: {
    label: "Optimasi selesai",
    tone: "border-signal/30 bg-signal/10 text-signal",
    detail: "Hasil, utilisasi, dan analisis sudah sesuai dengan input saat ini.",
  },
};

export function OptimizationAction({ status, validationErrors, onOptimize, hasResult, samples, capacity }: OptimizationActionProps) {
  const copy = statusCopy[status];
  const totalDemand = samples.reduce((total, sample) => total + sample.maxDemand, 0);
  const totalCapacity = capacity.machineMinutes + capacity.operatorMinutes + capacity.reportMinutes;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className={`rounded-lg border p-4 ${copy.tone}`} aria-live="polite">
        <p className="text-sm font-semibold">{copy.label}</p>
        <p className="mt-2 text-sm leading-6 text-ink">{copy.detail}</p>
        {hasResult && status === "dirty" ? (
          <p className="mt-2 text-sm font-medium text-caution">Hasil lama tetap tampil, tetapi perlu diperbarui sebelum dipakai untuk laporan.</p>
        ) : null}
      </div>

      <div className="rounded-lg border border-line bg-field p-4">
        <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs font-semibold text-steel">Tipe sampel</p>
            <p className="mt-1 font-semibold text-ink">{samples.length}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-steel">Maks. demand</p>
            <p className="mt-1 font-semibold text-ink">{totalDemand}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs font-semibold text-steel">Total kapasitas</p>
            <p className="mt-1 font-semibold text-ink">{formatMinutes(totalCapacity)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOptimize}
          className="w-full rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          aria-describedby={validationErrors.length > 0 ? "step-validation-summary" : undefined}
        >
          Jalankan Optimasi
        </button>
        <p className="mt-3 text-center text-xs text-steel">Mengunci input saat ini sebagai hasil optimasi baru.</p>
      </div>

      {validationErrors.length > 0 && (
        <div
          id="validation-summary"
          className="lg:col-span-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          tabIndex={-1}
          aria-live="polite"
        >
          <h3 id="step-validation-summary" className="font-semibold">Input perlu diperiksa</h3>
          <p className="mt-1 text-red-700">Perbaiki field berikut sebelum menjalankan optimasi.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {validationErrors.map((error) => (
              <li key={`${error.field}-${error.message}`}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
