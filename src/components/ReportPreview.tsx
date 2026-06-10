import type { OptimizationResult, ResourceCapacity, SampleType } from "../types";
import type { SimplexResult } from "../lib/simplex";
import { formatMinutes, formatPercent, generatedDateLabel } from "../lib/formatter";

type ReportPreviewProps = {
  samples: SampleType[];
  capacity: ResourceCapacity;
  resultSamples: SampleType[];
  resultCapacity: ResourceCapacity;
  result: OptimizationResult | null;
  generatedAt: Date;
  isOutdated: boolean;
  statusLabel: string;
  simplexResult: SimplexResult | null;
};

export function ReportPreview({
  samples,
  capacity,
  resultSamples,
  resultCapacity,
  result,
  generatedAt,
  isOutdated,
  statusLabel,
  simplexResult,
}: ReportPreviewProps) {
  return (
    <section className="print-only">
      <div className="mb-6">
        <h1>Laporan PressTest Optimizer</h1>
        <p>Status: {statusLabel}</p>
        <p>Waktu optimasi terakhir: {result ? generatedDateLabel(generatedAt) : "Belum ada optimasi"}</p>
        <p>Sumber data: data simulatif untuk demonstrasi akademik.</p>
        {isOutdated && <p>Catatan: hasil dan analisis berdasarkan optimasi terakhir, bukan input terbaru yang sudah diedit.</p>}
      </div>

      <h2>Data Input Sampel Saat Ini</h2>
      <table>
        <thead>
          <tr>
            <th>Tipe Sampel</th>
            <th>Mesin</th>
            <th>Operator</th>
            <th>Laporan</th>
            <th>Prioritas</th>
            <th>Permintaan Maks.</th>
          </tr>
        </thead>
        <tbody>
          {samples.map((sample) => (
            <tr key={sample.id}>
              <td>{sample.name}</td>
              <td>{sample.machineTime}</td>
              <td>{sample.operatorTime}</td>
              <td>{sample.reportTime}</td>
              <td>{sample.priorityScore}</td>
              <td>{sample.maxDemand}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Kapasitas Sumber Daya Saat Ini</h2>
      <table>
        <tbody>
          <tr>
            <th>Mesin Press</th>
            <td>{formatMinutes(capacity.machineMinutes)}</td>
          </tr>
          <tr>
            <th>Operator</th>
            <td>{formatMinutes(capacity.operatorMinutes)}</td>
          </tr>
          <tr>
            <th>Pelaporan</th>
            <td>{formatMinutes(capacity.reportMinutes)}</td>
          </tr>
        </tbody>
      </table>

      <PrintModel samples={samples} capacity={capacity} />

      <PrintSimplexResult samples={samples} result={simplexResult} />

      <h2>Jadwal Integer Praktis</h2>
      {result ? (
        <>
          <table>
            <tbody>
              {resultSamples.map((sample) => (
                <tr key={sample.id}>
                  <th>{sample.name}</th>
                  <td>{result.quantities[sample.id] ?? 0} sampel</td>
                </tr>
              ))}
              <tr>
                <th>Skor Prioritas Total</th>
                <td>{result.totalScore}</td>
              </tr>
              <tr>
                <th>Total Sampel Dijadwalkan</th>
                <td>{result.totalSamples}</td>
              </tr>
              <tr>
                <th>Bottleneck</th>
                <td>{result.bottleneck}</td>
              </tr>
            </tbody>
          </table>

          <h2>Utilisasi Sumber Daya</h2>
          <table>
            <tbody>
              <tr>
                <th>Mesin Press</th>
                <td>{formatMinutes(result.usedMachine)} terpakai, sisa {formatMinutes(result.remainingMachine)} dari {formatMinutes(resultCapacity.machineMinutes)}</td>
                <td>{formatPercent(result.machineUtilization)}</td>
              </tr>
              <tr>
                <th>Operator</th>
                <td>{formatMinutes(result.usedOperator)} terpakai, sisa {formatMinutes(result.remainingOperator)} dari {formatMinutes(resultCapacity.operatorMinutes)}</td>
                <td>{formatPercent(result.operatorUtilization)}</td>
              </tr>
              <tr>
                <th>Pelaporan</th>
                <td>{formatMinutes(result.usedReport)} terpakai, sisa {formatMinutes(result.remainingReport)} dari {formatMinutes(resultCapacity.reportMinutes)}</td>
                <td>{formatPercent(result.reportUtilization)}</td>
              </tr>
            </tbody>
          </table>

          <h2>Analisis Bottleneck</h2>
          <p>
            {isOutdated
              ? "Catatan: analisis ini berdasarkan hasil optimasi terakhir dan belum mencerminkan perubahan input terbaru. "
              : ""}
            {result.analysis}
          </p>
        </>
      ) : (
        <p>Belum ada hasil optimasi.</p>
      )}
    </section>
  );
}

function PrintSimplexResult({ samples, result }: { samples: SampleType[]; result: SimplexResult | null }) {
  return (
    <>
      <h2>Hasil Simplex LP Relaxation</h2>
      {result ? (
        <>
          <table>
            <tbody>
              <tr>
                <th>Objective Value</th>
                <td>{formatDecimal(result.objectiveValue)}</td>
              </tr>
              <tr>
                <th>Status</th>
                <td>{result.feasible && result.bounded ? "Optimal" : result.message}</td>
              </tr>
              <tr>
                <th>Iterasi</th>
                <td>{Math.max(result.iterations.length - 1, 0)}</td>
              </tr>
            </tbody>
          </table>

          <h3>Nilai Variabel Relaksasi</h3>
          <table>
            <tbody>
              {samples.map((sample, index) => (
                <tr key={sample.id}>
                  <th>x{index + 1} ({sample.name})</th>
                  <td>{formatDecimal(result.variables[sample.id] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>Slack Values</h3>
          <table>
            <tbody>
              {result.slacks.map((slack) => (
                <tr key={slack.name}>
                  <th>{slack.name}</th>
                  <td>{formatDecimal(slack.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>Hasil Simplex tidak tersedia karena input model belum valid.</p>
      )}
    </>
  );
}

function PrintModel({ samples, capacity }: { samples: SampleType[]; capacity: ResourceCapacity }) {
  const variables = samples.map((sample, index) => ({
    symbol: `x${index + 1}`,
    sample,
  }));
  const objective = variables.map(({ symbol, sample }) => `${sample.priorityScore}${symbol}`).join(" + ") || "0";
  const machine = variables.map(({ symbol, sample }) => `${sample.machineTime}${symbol}`).join(" + ") || "0";
  const operator = variables.map(({ symbol, sample }) => `${sample.operatorTime}${symbol}`).join(" + ") || "0";
  const reporting = variables.map(({ symbol, sample }) => `${sample.reportTime}${symbol}`).join(" + ") || "0";
  const nonNegative = variables.map(({ symbol }) => symbol).join(", ") || "x";

  return (
    <>
      <h2>Model Matematis</h2>
      <h3>Variabel Keputusan</h3>
      {variables.length > 0 ? (
        <ul>
          {variables.map(({ symbol, sample }) => (
            <li key={sample.id}>
              <strong>{symbol}</strong> = jumlah sampel {sample.name || "tanpa nama"} yang diuji
            </li>
          ))}
        </ul>
      ) : (
        <p>Belum ada tipe sampel.</p>
      )}

      <h3>Maximize</h3>
      <pre>Z = {objective}</pre>

      <h3>Subject To</h3>
      <pre>{machine} &lt;= {capacity.machineMinutes}   Mesin press</pre>
      <pre>{operator} &lt;= {capacity.operatorMinutes}   Operator</pre>
      <pre>{reporting} &lt;= {capacity.reportMinutes}   Pelaporan</pre>
      {variables.map(({ symbol, sample }) => (
        <pre key={sample.id}>0 &lt;= {symbol} &lt;= {sample.maxDemand}   {sample.name}</pre>
      ))}
      <pre>{nonNegative} integer and non-negative</pre>
    </>
  );
}

function formatDecimal(value: number): string {
  return Number.isInteger(value) ? value.toLocaleString("en-US") : value.toFixed(3);
}
