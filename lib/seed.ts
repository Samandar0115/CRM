import type { AppData, Employee } from "./types";

const SEED_EMPLOYEES: Employee[] = [
  {
    id: "emp_manager",
    name: "Boshqaruvchi (Men)",
    role: "manager",
    username: "boshqaruvchi",
    passwordHash:
      "b91906a46dded591e06d880abf568acc22eccd282fce1bed1260e14020fdd8ae",
    mustChangePassword: true,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_1",
    name: "Operator 1",
    role: "operator",
    username: "operator1",
    passwordHash:
      "941e65af88e0945c9f7db5c306b0ef0fc5763df6bfc9d339ff235195885083a2",
    mustChangePassword: true,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_2",
    name: "Operator 2",
    role: "operator",
    username: "operator2",
    passwordHash:
      "6eed3508eee654f48cc4d57910ead9310e4b2b386248d56bd40bbf16fcd9a77f",
    mustChangePassword: true,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_3",
    name: "Operator 3",
    role: "operator",
    username: "operator3",
    passwordHash:
      "0a722a639ab7d77124cdd29a0ad96ff421d50dc97a079705c4d5b2d97cf347b0",
    mustChangePassword: true,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "emp_op_4",
    name: "Operator 4",
    role: "operator",
    username: "operator4",
    passwordHash:
      "d71c5645cc3d232bcbd657888c4ff6ac0c6e33e2b89fb2162f8d96f276e8623a",
    mustChangePassword: true,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export function defaultAppData(): AppData {
  return {
    version: 2,
    customers: [],
    employees: SEED_EMPLOYEES.map((e) => ({ ...e })),
  };
}

export const DEFAULT_CREDENTIALS = [
  { username: "boshqaruvchi", password: "boshliq2026", role: "Boshqaruvchi" },
  { username: "operator1", password: "operator1", role: "Operator 1" },
  { username: "operator2", password: "operator2", role: "Operator 2" },
  { username: "operator3", password: "operator3", role: "Operator 3" },
  { username: "operator4", password: "operator4", role: "Operator 4" },
];
