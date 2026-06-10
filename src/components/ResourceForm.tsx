import type { ResourceCapacity, ValidationError } from "../types";

type ResourceFormProps = {
  capacity: ResourceCapacity;
  setCapacity: (capacity: ResourceCapacity) => void;
  errors: ValidationError[];
};

const fields: Array<{
  key: keyof ResourceCapacity;
  label: string;
  hint: string;
}> = [
  { key: "machineMinutes", label: "Kapasitas Mesin Press", hint: "Total menit mesin tersedia" },
  { key: "operatorMinutes", label: "Kapasitas Operator", hint: "Total menit operator tersedia" },
  { key: "reportMinutes", label: "Kapasitas Pelaporan", hint: "Total menit pelaporan tersedia" },
];

export function ResourceForm({ capacity, setCapacity, errors }: ResourceFormProps) {
  function hasError(field: keyof ResourceCapacity) {
    return errors.some((error) => error.field === field);
  }

  function updateCapacity(field: keyof ResourceCapacity, value: string) {
    setCapacity({
      ...capacity,
      [field]: value === "" ? 0 : Number(value),
    });
  }

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-3">
        {fields.map((field) => (
          <label
            key={field.key}
            className="block rounded-lg border border-line bg-field p-5 transition focus-within:border-press focus-within:ring-2 focus-within:ring-press/15"
          >
            <span className="block text-base font-semibold text-ink">{field.label}</span>
            <span className="mt-1 block text-sm text-steel">{field.hint}</span>
            <div className="mt-4 flex items-center gap-3">
              <input
                id={`capacity-${field.key}`}
                name={field.key}
                type="number"
                inputMode="decimal"
                autoComplete="off"
                min="1"
                step="any"
                value={capacity[field.key]}
                onChange={(event) => updateCapacity(field.key, event.target.value)}
                className={`editable-input h-12 min-w-0 flex-1 text-right text-lg font-semibold tabular-nums ${
                  hasError(field.key) ? "border-red-400 bg-red-50" : ""
                }`}
                aria-invalid={hasError(field.key)}
              />
              <span className="w-14 text-sm font-semibold text-steel">menit</span>
            </div>
          </label>
        ))}
      </div>

      {errors.length > 0 && (
        <div className="no-print mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Validasi kapasitas</p>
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
