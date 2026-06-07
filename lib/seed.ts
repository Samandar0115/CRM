import type { AppData, Employee } from "./types";

const SEED_EMPLOYEES: Employee[] = [
  {
    id: "emp_manager",
    name: "Boshqaruvchi (Men)",
    role: "manager",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_1",
    name: "Operator 1",
    role: "operator",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_2",
    name: "Operator 2",
    role: "operator",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_3",
    name: "Operator 3",
    role: "operator",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_4",
    name: "Operator 4",
    role: "operator",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export function defaultAppData(): AppData {
  return {
    version: 1,
    customers: [],
    employees: SEED_EMPLOYEES.map((e) => ({ ...e })),
    currentOperatorId: "emp_manager",
  };
}
