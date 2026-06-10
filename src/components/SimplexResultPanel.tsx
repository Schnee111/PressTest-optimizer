import type { SampleType } from "../types";
import type { SimplexResult } from "../lib/simplex";
import { formatNumber } from "../lib/formatter";

type SimplexResultPanelProps = {
  samples: SampleType[];
  result: SimplexResult | null;
};

export function SimplexResultPanel({ samples, result }: SimplexResultPanelProps) {
  if (!result) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-field p-5 text-center text-sm text-steel">
        Hasil Simplex akan muncul setelah input model valid.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-line bg-field p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-ink">Simplex Method Result</h3>
          <p className="mt-1 text-sm text-steel">
            Relaksasi LP: variabel boleh bernilai pecahan. Rekomendasi praktik tetap memakai enumerasi integer.
          </p>
        </div>
        <span className="inline-flex w-fit rounded-full bg-press/10 px-3 py-1 text-xs font-semibold text-press">
          LP Relaxation
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <Metric label="Objective Value" value={formatDecimal(result.objectiveValue)} />
        <Metric label="Status" value={result.feasible && result.bounded ? "Optimal" : result.message} />
        <Metric label="Iterasi" value={formatNumber(Math.max(result.iterations.length - 1, 0))} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-line bg-white p-3">
          <p className="text-sm font-semibold text-ink">Nilai Variabel</p>
          <div className="mt-3 space-y-2 text-sm">
            {samples.map((sample, index) => (
              <div key={sample.id} className="flex items-center justify-between gap-3">
                <span className="min-w-0 break-words text-steel">
                  x{index + 1} ({sample.name})
                </span>
                <span className="font-semibold tabular-nums text-ink">{formatDecimal(result.variables[sample.id] ?? 0)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-line bg-white p-3">
          <p className="text-sm font-semibold text-ink">Slack Values</p>
          <div className="mt-3 space-y-2 text-sm">
            {result.slacks.map((slack) => (
              <div key={slack.name} className="flex items-center justify-between gap-3">
                <span className="min-w-0 break-words text-steel">{slack.name}</span>
                <span className="font-semibold tabular-nums text-ink">{formatDecimal(slack.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-md border border-line bg-white p-3">
          <p className="text-sm font-semibold text-ink">Ringkasan Iterasi</p>
          <div className="mt-3 max-h-56 overflow-auto">
            <table className="min-w-full text-left text-xs">
              <thead className="text-steel">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Iterasi</th>
                  <th className="py-2 pr-3 font-semibold">Entering</th>
                  <th className="py-2 pr-3 font-semibold">Leaving</th>
                  <th className="py-2 pr-3 text-right font-semibold">Z</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.iterations.map((iteration) => (
                  <tr key={iteration.iteration}>
                    <td className="py-2 pr-3 tabular-nums">{iteration.iteration}</td>
                    <td className="py-2 pr-3">{iteration.entering ?? "-"}</td>
                    <td className="py-2 pr-3">{iteration.leaving ?? "-"}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{formatDecimal(iteration.objectiveValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-md border border-line bg-ink p-3 text-white">
          <p className="text-sm font-semibold text-teal-100">Final Tableau</p>
          <div className="mt-3 overflow-auto">
            <table className="min-w-full text-right font-mono text-xs">
              <thead className="text-slate-300">
                <tr>
                  <th className="py-2 pr-3 text-left font-semibold">Basis</th>
                  {result.finalTableau.headers.map((header) => (
                    <th key={header} className="py-2 pl-3 font-semibold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.finalTableau.rows.map((row) => (
                  <tr key={row.basis} className="border-t border-white/10">
                    <td className="py-2 pr-3 text-left text-teal-100">{row.basis}</td>
                    {row.values.map((value, index) => (
                      <td key={`${row.basis}-${index}`} className="py-2 pl-3 tabular-nums">{formatDecimal(value)}</td>
                    ))}
                  </tr>
                ))}
                {result.finalTableau.objectiveRow.length > 0 && (
                  <tr className="border-t border-white/20 text-teal-100">
                    <td className="py-2 pr-3 text-left">Z</td>
                    {result.finalTableau.objectiveRow.map((value, index) => (
                      <td key={`z-${index}`} className="py-2 pl-3 tabular-nums">{formatDecimal(value)}</td>
                    ))}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-white p-3">
      <p className="text-xs font-semibold text-steel">{label}</p>
      <p className="mt-1 break-words text-base font-semibold tabular-nums text-ink">{value}</p>
    </div>
  );
}

function formatDecimal(value: number): string {
  return Number.isInteger(value) ? formatNumber(value) : value.toFixed(3);
}
