import type { SampleType, ValidationError } from "../types";

type SampleTableProps = {
  samples: SampleType[];
  setSamples: (samples: SampleType[]) => void;
  errors: ValidationError[];
};

const numericFields: Array<{
  key: keyof Pick<SampleType, "machineTime" | "operatorTime" | "reportTime" | "priorityScore" | "maxDemand">;
  label: string;
  step?: string;
}> = [
  { key: "machineTime", label: "Waktu Mesin" },
  { key: "operatorTime", label: "Waktu Operator" },
  { key: "reportTime", label: "Waktu Laporan" },
  { key: "priorityScore", label: "Skor Prioritas" },
  { key: "maxDemand", label: "Permintaan Maks.", step: "1" },
];

export function SampleTable({ samples, setSamples, errors }: SampleTableProps) {
  function hasError(field: string) {
    return errors.some((error) => error.field === field);
  }

  function updateSample(id: string, field: keyof SampleType, value: string | number) {
    setSamples(
      samples.map((sample) => {
        if (sample.id !== id) {
          return sample;
        }
        return {
          ...sample,
          [field]: value,
        };
      }),
    );
  }

  function updateNumeric(id: string, field: keyof SampleType, value: string) {
    const numberValue = value === "" ? 0 : Number(value);
    const normalized = field === "maxDemand" ? Math.trunc(numberValue) : numberValue;
    updateSample(id, field, normalized);
  }

  function addSample() {
    const nextLetter = String.fromCharCode(65 + (samples.length % 26));
    setSamples([
      ...samples,
      {
        id: `sample-${Date.now()}`,
        name: `Type ${nextLetter}`,
        machineTime: 0,
        operatorTime: 0,
        reportTime: 0,
        priorityScore: 0,
        maxDemand: 0,
      },
    ]);
  }

  function removeSample(id: string) {
    const sample = samples.find((item) => item.id === id);
    const confirmed = window.confirm(`Hapus ${sample?.name || "tipe sampel ini"} dari model jadwal?`);
    if (!confirmed) {
      return;
    }

    setSamples(samples.filter((sample) => sample.id !== id));
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">Konfigurasi dapat diedit langsung</p>
          <p className="mt-1 text-sm text-steel">Satuan waktu adalah menit per sampel. Permintaan maks. harus bilangan bulat.</p>
        </div>
        <button
          type="button"
          onClick={addSample}
          className="no-print rounded-md bg-signal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2"
        >
          Tambah Tipe Sampel
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="min-w-full divide-y divide-line text-sm">
          <caption className="sr-only">Tabel konfigurasi tipe sampel pengujian</caption>
          <thead className="bg-field">
            <tr>
              <th className="min-w-56 px-4 py-3 text-left font-semibold text-steel">Tipe Sampel</th>
              {numericFields.map((field) => (
                <th key={field.key} className="min-w-36 px-4 py-3 text-left font-semibold text-steel">
                  {field.label}
                </th>
              ))}
              <th className="no-print px-4 py-3 text-left font-semibold text-steel">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {samples.length === 0 && (
              <tr>
                <td colSpan={numericFields.length + 2} className="px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-ink">Belum ada tipe sampel.</p>
                  <p className="mt-1 text-sm text-steel">Tambahkan minimal satu tipe sampel untuk membangun model optimasi.</p>
                </td>
              </tr>
            )}
            {samples.map((sample, index) => (
              <tr key={sample.id}>
                <td className="px-4 py-3">
                  <input
                    id={`sample-${sample.id}-name`}
                    name={`samples[${index}].name`}
                    autoComplete="off"
                    value={sample.name}
                    onChange={(event) => updateSample(sample.id, "name", event.target.value)}
                    className={`editable-input ${hasError(`samples.${index}.name`) ? "border-red-400 bg-red-50" : ""}`}
                    aria-invalid={hasError(`samples.${index}.name`)}
                    aria-label={`Nama untuk ${sample.name || "sampel"}`}
                  />
                </td>
                {numericFields.map((field) => (
                  <td key={field.key} className="px-4 py-3">
                    <input
                      id={`sample-${sample.id}-${field.key}`}
                      name={`samples[${index}].${field.key}`}
                      type="number"
                      inputMode="decimal"
                      autoComplete="off"
                      min="0"
                      step={field.step ?? "any"}
                      value={sample[field.key]}
                      onChange={(event) => updateNumeric(sample.id, field.key, event.target.value)}
                      className={`editable-input text-right tabular-nums ${
                        hasError(`samples.${index}.${field.key}`) ? "border-red-400 bg-red-50" : ""
                      }`}
                      aria-invalid={hasError(`samples.${index}.${field.key}`)}
                      aria-label={`${field.label} untuk ${sample.name}`}
                    />
                  </td>
                ))}
                <td className="no-print px-4 py-3">
                  <button
                    type="button"
                    onClick={() => removeSample(sample.id)}
                    className="rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {errors.length > 0 && (
        <div className="no-print mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Validasi sampel</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errors.map((error) => (
              <li key={`${error.field}-${error.message}`}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
