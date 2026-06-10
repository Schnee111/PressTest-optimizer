import type { ResourceCapacity, SampleType } from "../types";

export const defaultSamples: SampleType[] = [
  {
    id: "type-a",
    name: "Type A",
    machineTime: 30,
    operatorTime: 20,
    reportTime: 10,
    priorityScore: 50,
    maxDemand: 8,
  },
  {
    id: "type-b",
    name: "Type B",
    machineTime: 45,
    operatorTime: 25,
    reportTime: 15,
    priorityScore: 70,
    maxDemand: 6,
  },
  {
    id: "type-c",
    name: "Type C",
    machineTime: 60,
    operatorTime: 35,
    reportTime: 20,
    priorityScore: 90,
    maxDemand: 5,
  },
];

export const defaultCapacity: ResourceCapacity = {
  machineMinutes: 480,
  operatorMinutes: 300,
  reportMinutes: 160,
};

export const STORAGE_KEYS = {
  samples: "presstest:samples",
  capacity: "presstest:capacity",
} as const;
