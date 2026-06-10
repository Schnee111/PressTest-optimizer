import type { ResourceCapacity, SampleType } from "../types";

export type SimplexSlack = {
  name: string;
  value: number;
};

export type SimplexIteration = {
  iteration: number;
  entering: string | null;
  leaving: string | null;
  pivotValue: number | null;
  objectiveValue: number;
};

export type SimplexTableau = {
  headers: string[];
  rows: Array<{
    basis: string;
    values: number[];
  }>;
  objectiveRow: number[];
};

export type SimplexResult = {
  feasible: boolean;
  bounded: boolean;
  objectiveValue: number;
  variables: Record<string, number>;
  slacks: SimplexSlack[];
  iterations: SimplexIteration[];
  finalTableau: SimplexTableau;
  message: string;
};

const EPSILON = 1e-9;
const MAX_ITERATIONS = 100;

export function solveSimplexRelaxation(samples: SampleType[], capacity: ResourceCapacity): SimplexResult {
  const variableNames = samples.map((_, index) => `x${index + 1}`);
  const constraints = buildConstraints(samples, capacity);
  const slackNames = constraints.map((_, index) => `s${index + 1}`);
  const headers = [...variableNames, ...slackNames, "RHS"];

  if (samples.length === 0 || constraints.length === 0) {
    return emptyResult(samples, headers, "Model belum memiliki variabel keputusan.");
  }

  const width = samples.length + constraints.length + 1;
  const rhsIndex = width - 1;
  const tableau = constraints.map((constraint, rowIndex) => {
    const row = Array(width).fill(0) as number[];
    constraint.coefficients.forEach((coefficient, columnIndex) => {
      row[columnIndex] = coefficient;
    });
    row[samples.length + rowIndex] = 1;
    row[rhsIndex] = constraint.rhs;
    return row;
  });

  const objectiveRow = Array(width).fill(0) as number[];
  samples.forEach((sample, index) => {
    objectiveRow[index] = -sample.priorityScore;
  });

  const basis = [...slackNames];
  const iterations: SimplexIteration[] = [
    {
      iteration: 0,
      entering: null,
      leaving: null,
      pivotValue: null,
      objectiveValue: 0,
    },
  ];

  let bounded = true;

  for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration += 1) {
    const enteringColumn = findEnteringColumn(objectiveRow);
    if (enteringColumn === -1) {
      break;
    }

    const leavingRow = findLeavingRow(tableau, enteringColumn, rhsIndex);
    if (leavingRow === -1) {
      bounded = false;
      break;
    }

    const pivotValue = tableau[leavingRow][enteringColumn];
    const leaving = basis[leavingRow];
    pivot(tableau, objectiveRow, leavingRow, enteringColumn);
    basis[leavingRow] = headers[enteringColumn];

    iterations.push({
      iteration,
      entering: headers[enteringColumn],
      leaving,
      pivotValue,
      objectiveValue: sanitize(objectiveRow[rhsIndex]),
    });
  }

  const variables = extractVariableValues(samples, variableNames, basis, tableau, rhsIndex);
  const slacks = constraints.map((constraint, index) => ({
    name: constraint.name,
    value: sanitize(getBasisValue(slackNames[index], basis, tableau, rhsIndex)),
  }));

  return {
    feasible: true,
    bounded,
    objectiveValue: sanitize(objectiveRow[rhsIndex]),
    variables,
    slacks,
    iterations,
    finalTableau: {
      headers,
      rows: tableau.map((row, index) => ({
        basis: basis[index],
        values: row.map(sanitize),
      })),
      objectiveRow: objectiveRow.map(sanitize),
    },
    message: bounded
      ? "Solusi relaksasi LP ditemukan dengan Simplex Method."
      : "Model relaksasi LP tidak terbatas pada formulasi saat ini.",
  };
}

function buildConstraints(samples: SampleType[], capacity: ResourceCapacity) {
  const constraints = [
    {
      name: "Slack Mesin Press",
      coefficients: samples.map((sample) => sample.machineTime),
      rhs: capacity.machineMinutes,
    },
    {
      name: "Slack Operator",
      coefficients: samples.map((sample) => sample.operatorTime),
      rhs: capacity.operatorMinutes,
    },
    {
      name: "Slack Pelaporan",
      coefficients: samples.map((sample) => sample.reportTime),
      rhs: capacity.reportMinutes,
    },
  ];

  samples.forEach((sample, index) => {
    constraints.push({
      name: `Slack Demand ${sample.name || `x${index + 1}`}`,
      coefficients: samples.map((_, columnIndex) => (columnIndex === index ? 1 : 0)),
      rhs: sample.maxDemand,
    });
  });

  return constraints;
}

function findEnteringColumn(objectiveRow: number[]): number {
  let enteringColumn = -1;
  let mostNegative = -EPSILON;

  for (let index = 0; index < objectiveRow.length - 1; index += 1) {
    if (objectiveRow[index] < mostNegative) {
      mostNegative = objectiveRow[index];
      enteringColumn = index;
    }
  }

  return enteringColumn;
}

function findLeavingRow(tableau: number[][], enteringColumn: number, rhsIndex: number): number {
  let leavingRow = -1;
  let bestRatio = Number.POSITIVE_INFINITY;

  tableau.forEach((row, rowIndex) => {
    const coefficient = row[enteringColumn];
    if (coefficient > EPSILON) {
      const ratio = row[rhsIndex] / coefficient;
      if (ratio < bestRatio - EPSILON) {
        bestRatio = ratio;
        leavingRow = rowIndex;
      }
    }
  });

  return leavingRow;
}

function pivot(tableau: number[][], objectiveRow: number[], pivotRow: number, pivotColumn: number): void {
  const pivotValue = tableau[pivotRow][pivotColumn];
  tableau[pivotRow] = tableau[pivotRow].map((value) => value / pivotValue);

  tableau.forEach((row, rowIndex) => {
    if (rowIndex === pivotRow) {
      return;
    }
    eliminate(row, tableau[pivotRow], pivotColumn);
  });

  eliminate(objectiveRow, tableau[pivotRow], pivotColumn);
}

function eliminate(row: number[], pivotRow: number[], pivotColumn: number): void {
  const factor = row[pivotColumn];
  if (Math.abs(factor) <= EPSILON) {
    return;
  }

  for (let index = 0; index < row.length; index += 1) {
    row[index] -= factor * pivotRow[index];
  }
}

function extractVariableValues(
  samples: SampleType[],
  variableNames: string[],
  basis: string[],
  tableau: number[][],
  rhsIndex: number,
): Record<string, number> {
  return samples.reduce<Record<string, number>>((values, sample, index) => {
    values[sample.id] = sanitize(getBasisValue(variableNames[index], basis, tableau, rhsIndex));
    return values;
  }, {});
}

function getBasisValue(name: string, basis: string[], tableau: number[][], rhsIndex: number): number {
  const rowIndex = basis.findIndex((basisName) => basisName === name);
  return rowIndex === -1 ? 0 : tableau[rowIndex][rhsIndex];
}

function emptyResult(samples: SampleType[], headers: string[], message: string): SimplexResult {
  return {
    feasible: false,
    bounded: true,
    objectiveValue: 0,
    variables: samples.reduce<Record<string, number>>((values, sample) => {
      values[sample.id] = 0;
      return values;
    }, {}),
    slacks: [],
    iterations: [],
    finalTableau: {
      headers,
      rows: [],
      objectiveRow: [],
    },
    message,
  };
}

function sanitize(value: number): number {
  if (Math.abs(value) <= EPSILON) {
    return 0;
  }
  return Number(value.toFixed(6));
}
