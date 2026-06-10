export type SampleType = {
  id: string;
  name: string;
  machineTime: number;
  operatorTime: number;
  reportTime: number;
  priorityScore: number;
  maxDemand: number;
};

export type ResourceCapacity = {
  machineMinutes: number;
  operatorMinutes: number;
  reportMinutes: number;
};

export type OptimizationResult = {
  quantities: Record<string, number>;
  totalScore: number;
  totalSamples: number;
  usedMachine: number;
  usedOperator: number;
  usedReport: number;
  remainingMachine: number;
  remainingOperator: number;
  remainingReport: number;
  machineUtilization: number;
  operatorUtilization: number;
  reportUtilization: number;
  bottleneck: string;
  feasible: boolean;
  analysis: string;
};

export type ValidationError = {
  field: string;
  message: string;
};
