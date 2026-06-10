import type { OptimizationResult, ResourceCapacity, SampleType } from "../types";

type Candidate = Omit<OptimizationResult, "analysis">;

const resourceLabels = {
  machine: "Mesin Press",
  operator: "Operator",
  report: "Pelaporan",
} as const;

export function optimizeSchedule(samples: SampleType[], capacity: ResourceCapacity): OptimizationResult {
  if (samples.length === 0) {
    return withAnalysis(samples, emptyResult(false, capacity));
  }

  let best: Candidate | null = null;
  const current: Record<string, number> = {};

  function visit(index: number): void {
    if (index === samples.length) {
      const candidate = buildCandidate(samples, capacity, current);
      if (candidate.feasible && isBetterCandidate(candidate, best)) {
        best = candidate;
      }
      return;
    }

    const sample = samples[index];
    for (let quantity = 0; quantity <= sample.maxDemand; quantity += 1) {
      current[sample.id] = quantity;
      visit(index + 1);
    }
  }

  visit(0);

  return withAnalysis(samples, best ?? emptyResult(false, capacity));
}

export function generateAnalysis(samples: SampleType[], result: Omit<OptimizationResult, "analysis">): string {
  if (!result.feasible) {
    return "Tidak ada kombinasi jadwal yang memenuhi batasan sumber daya saat ini. Periksa kembali kapasitas atau konfigurasi sampel sebelum menjalankan optimasi ulang.";
  }

  if (result.totalSamples === 0) {
    return "Berdasarkan hasil optimasi, seluruh nilai demand atau kombinasi prioritas menghasilkan jadwal kosong. Tidak ada sampel yang direkomendasikan untuk diuji pada periode ini, sehingga belum ada bottleneck operasional yang signifikan.";
  }

  const quantitySummary = samples
    .map((sample) => `${result.quantities[sample.id] ?? 0} ${sample.name}`)
    .join(", ");

  return `Berdasarkan hasil optimasi, sistem merekomendasikan pengujian ${quantitySummary} dengan skor prioritas total ${result.totalScore}. Utilisasi mesin press mencapai ${result.machineUtilization.toFixed(1)}%, operator ${result.operatorUtilization.toFixed(1)}%, dan pelaporan ${result.reportUtilization.toFixed(1)}%. Bottleneck utama adalah ${result.bottleneck} karena memiliki persentase penggunaan tertinggi dibandingkan resource lain.`;
}

function buildCandidate(
  samples: SampleType[],
  capacity: ResourceCapacity,
  quantities: Record<string, number>,
): Candidate {
  const usedMachine = sumBy(samples, quantities, "machineTime");
  const usedOperator = sumBy(samples, quantities, "operatorTime");
  const usedReport = sumBy(samples, quantities, "reportTime");
  const totalScore = sumBy(samples, quantities, "priorityScore");
  const totalSamples = samples.reduce((total, sample) => total + (quantities[sample.id] ?? 0), 0);
  const feasible =
    usedMachine <= capacity.machineMinutes &&
    usedOperator <= capacity.operatorMinutes &&
    usedReport <= capacity.reportMinutes;

  const machineUtilization = utilization(usedMachine, capacity.machineMinutes);
  const operatorUtilization = utilization(usedOperator, capacity.operatorMinutes);
  const reportUtilization = utilization(usedReport, capacity.reportMinutes);

  return {
    quantities: { ...quantities },
    totalScore,
    totalSamples,
    usedMachine,
    usedOperator,
    usedReport,
    remainingMachine: capacity.machineMinutes - usedMachine,
    remainingOperator: capacity.operatorMinutes - usedOperator,
    remainingReport: capacity.reportMinutes - usedReport,
    machineUtilization,
    operatorUtilization,
    reportUtilization,
    bottleneck: totalSamples === 0 ? "Tidak ada bottleneck" : bottleneck(machineUtilization, operatorUtilization, reportUtilization),
    feasible,
  };
}

function emptyResult(feasible: boolean, capacity: ResourceCapacity): Candidate {
  return {
    quantities: {},
    totalScore: 0,
    totalSamples: 0,
    usedMachine: 0,
    usedOperator: 0,
    usedReport: 0,
    remainingMachine: capacity.machineMinutes,
    remainingOperator: capacity.operatorMinutes,
    remainingReport: capacity.reportMinutes,
    machineUtilization: 0,
    operatorUtilization: 0,
    reportUtilization: 0,
    bottleneck: "Tidak ada bottleneck",
    feasible,
  };
}

function withAnalysis(samples: SampleType[], result: Candidate): OptimizationResult {
  return {
    ...result,
    analysis: generateAnalysis(samples, result),
  };
}

function isBetterCandidate(candidate: Candidate, best: Candidate | null): boolean {
  if (!best) {
    return true;
  }

  if (candidate.totalScore !== best.totalScore) {
    return candidate.totalScore > best.totalScore;
  }

  if (candidate.totalSamples !== best.totalSamples) {
    return candidate.totalSamples > best.totalSamples;
  }

  return totalWaste(candidate) < totalWaste(best);
}

function totalWaste(result: Candidate): number {
  return result.remainingMachine + result.remainingOperator + result.remainingReport;
}

function utilization(used: number, capacity: number): number {
  if (capacity <= 0) {
    return 0;
  }
  return (used / capacity) * 100;
}

function bottleneck(machine: number, operator: number, report: number): string {
  const entries = [
    [resourceLabels.machine, machine],
    [resourceLabels.operator, operator],
    [resourceLabels.report, report],
  ] as const;

  return entries.reduce((highest, entry) => (entry[1] > highest[1] ? entry : highest), entries[0])[0];
}

function sumBy(
  samples: SampleType[],
  quantities: Record<string, number>,
  field: keyof Pick<SampleType, "machineTime" | "operatorTime" | "reportTime" | "priorityScore">,
): number {
  return samples.reduce((total, sample) => total + sample[field] * (quantities[sample.id] ?? 0), 0);
}
