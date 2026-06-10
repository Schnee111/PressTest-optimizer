import type { ResourceCapacity, SampleType } from "../types";

type MathModelProps = {
  samples: SampleType[];
  capacity: ResourceCapacity;
};

export function MathModel({ samples, capacity }: MathModelProps) {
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
    <div>
      {samples.length === 0 && (
        <div className="rounded-md border border-dashed border-line bg-field p-4 text-sm text-steel">
          Tambahkan minimal satu tipe sampel untuk menampilkan variabel keputusan, fungsi objektif, dan batasan.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-md border border-line bg-field p-4">
          <h3 className="text-sm font-semibold text-steel">Variabel Keputusan</h3>
          <dl className="mt-3 space-y-2 text-sm text-ink">
            {variables.map(({ symbol, sample }) => (
              <div key={sample.id} className="grid min-w-0 grid-cols-[3rem_1fr] gap-2">
                <dt className="font-mono font-semibold">{symbol}</dt>
                <dd className="break-words">jumlah sampel {sample.name || "tanpa nama"} yang diuji</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="overflow-x-auto rounded-md border border-line bg-ink p-4 font-mono text-sm leading-6 text-white">
          <p className="font-semibold text-teal-100">Maximize</p>
          <p>Z = {objective}</p>
          <p className="mt-3 font-semibold text-teal-100">Subject to</p>
          <p>{machine} &lt;= {capacity.machineMinutes} <span className="text-slate-300">Mesin press</span></p>
          <p>{operator} &lt;= {capacity.operatorMinutes} <span className="text-slate-300">Operator</span></p>
          <p>{reporting} &lt;= {capacity.reportMinutes} <span className="text-slate-300">Pelaporan</span></p>
          {variables.map(({ symbol, sample }) => (
            <p key={sample.id}>
              0 &lt;= {symbol} &lt;= {sample.maxDemand} <span className="text-slate-300">{sample.name}</span>
            </p>
          ))}
          <p>{nonNegative} &gt;= 0</p>
          <p>LP relaxation allows fractional values</p>
        </div>
      </div>
      <p className="mt-3 rounded-md border border-line bg-field px-4 py-3 text-sm leading-6 text-steel">
        Catatan: Relaksasi Simplex memperbolehkan nilai variabel pecahan. Rekomendasi jadwal praktis dihitung
        terpisah menggunakan enumerasi integer karena jumlah sampel harus berupa bilangan bulat.
      </p>
    </div>
  );
}
