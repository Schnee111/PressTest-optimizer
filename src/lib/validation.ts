import type { ResourceCapacity, SampleType, ValidationError } from "../types";

const sampleNumberFields: Array<keyof Pick<SampleType, "machineTime" | "operatorTime" | "reportTime" | "priorityScore">> = [
  "machineTime",
  "operatorTime",
  "reportTime",
  "priorityScore",
];

export function validateSamples(samples: SampleType[]): ValidationError[] {
  const errors: ValidationError[] = [];

  if (samples.length === 0) {
    errors.push({
      field: "samples",
      message: "Tambahkan minimal satu tipe sampel sebelum menjalankan optimasi.",
    });
  }

  samples.forEach((sample, index) => {
    const label = sample.name.trim() || `Baris ${index + 1}`;

    if (!sample.name.trim()) {
      errors.push({
        field: `samples.${index}.name`,
        message: `Isi nama sampel pada baris ${index + 1}.`,
      });
    }

    sampleNumberFields.forEach((field) => {
      const value = sample[field];
      if (!Number.isFinite(value) || value < 0) {
        errors.push({
          field: `samples.${index}.${field}`,
          message: `${label}: isi ${readableField(field).toLowerCase()} dengan nilai 0 atau lebih.`,
        });
      }
    });

    if (!Number.isInteger(sample.maxDemand) || sample.maxDemand < 0) {
      errors.push({
        field: `samples.${index}.maxDemand`,
        message: `${label}: isi permintaan maks. sebagai bilangan bulat 0 atau lebih.`,
      });
    }
  });

  return errors;
}

export function validateCapacity(capacity: ResourceCapacity): ValidationError[] {
  const fields: Array<[keyof ResourceCapacity, string]> = [
    ["machineMinutes", "Kapasitas mesin press"],
    ["operatorMinutes", "Kapasitas operator"],
    ["reportMinutes", "Kapasitas pelaporan"],
  ];

  return fields.flatMap(([field, label]) => {
    const value = capacity[field];
    if (!Number.isFinite(value) || value <= 0) {
      return [
        {
          field,
          message: `${label}: isi kapasitas lebih dari 0 menit.`,
        },
      ];
    }
    return [];
  });
}

export function validateInputs(samples: SampleType[], capacity: ResourceCapacity): ValidationError[] {
  return [...validateSamples(samples), ...validateCapacity(capacity)];
}

function readableField(field: string): string {
  const labels: Record<string, string> = {
    machineTime: "waktu mesin",
    operatorTime: "waktu operator",
    reportTime: "waktu laporan",
    priorityScore: "skor prioritas",
  };

  return labels[field] ?? field;
}
