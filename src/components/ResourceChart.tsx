import type { OptimizationResult } from "../types";
import { formatPercent } from "../lib/formatter";

type ResourceChartProps = {
  result: OptimizationResult | null;
  isOutdated: boolean;
};

export function ResourceChart({ result, isOutdated }: ResourceChartProps) {
  const data = [
    { resource: "Mesin Press", utilization: result?.machineUtilization ?? 0 },
    { resource: "Operator", utilization: result?.operatorUtilization ?? 0 },
    { resource: "Pelaporan", utilization: result?.reportUtilization ?? 0 },
  ];

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm font-semibold text-ink">Utilisasi dari optimasi terakhir</p>
        {isOutdated && (
          <span className="inline-flex w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-caution">
            Perlu diperbarui
          </span>
        )}
      </div>
      {!result && (
        <div className="mt-4 rounded-md border border-dashed border-line bg-field p-5 text-center text-sm text-steel">
          Utilisasi akan muncul setelah optimasi pertama berhasil dijalankan.
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-4">
          {data.map((item) => (
            <div
              key={item.resource}
              className={`rounded-md border p-3 ${result.bottleneck === item.resource ? "border-caution/40 bg-amber-50" : "border-line bg-field"}`}
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{item.resource}</span>
                <span className="tabular-nums text-ink">{formatPercent(item.utilization)}</span>
              </div>
              <div
                className="mt-2 h-2.5 rounded-full bg-slate-100"
                role="meter"
                aria-label={`${item.resource} utilization`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(item.utilization)}
              >
                <div
                  className={`h-2.5 rounded-full ${result.bottleneck === item.resource ? "bg-caution" : "bg-signal"}`}
                  style={{ width: `${Math.min(item.utilization, 100)}%` }}
                />
              </div>
              {result.bottleneck === item.resource && (
                <p className="mt-2 text-xs font-semibold text-caution">Bottleneck utama</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
