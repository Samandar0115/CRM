"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import type { AppData, Customer, Employee, Interaction } from "./types";
import { defaultAppData } from "./seed";

const STORAGE_KEY = "ipost_vip_crm_v2";
const DATA_VERSION = 2;

let cache: AppData | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): AppData {
  if (typeof window === "undefined") return defaultAppData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = defaultAppData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed.version || parsed.version < DATA_VERSION) {
      const seed = defaultAppData();
      const seedById = new Map(seed.employees.map((e) => [e.id, e]));
      const employees = (parsed.employees ?? []).map((e: Employee & { username?: string; passwordHash?: string }) => {
        if (e.username && e.passwordHash) return e;
        const seeded = seedById.get(e.id);
        if (seeded) {
          return {
            ...e,
            username: seeded.username,
            passwordHash: seeded.passwordHash,
            mustChangePassword: true,
          };
        }
        const fallbackUser = (e.name || "user")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "")
          .slice(0, 16) || `user${Math.random().toString(36).slice(2, 6)}`;
        return {
          ...e,
          username: fallbackUser,
          passwordHash:
            "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
          mustChangePassword: true,
        };
      });
      const seededNotInParsed = seed.employees.filter(
        (s) => !employees.some((e: Employee) => e.id === s.id)
      );
      return {
        ...seed,
        ...parsed,
        employees: [...employees, ...seededNotInParsed],
        session: undefined,
        version: DATA_VERSION,
      };
    }
    return parsed;
  } catch {
    return defaultAppData();
  }
}

function writeToStorage(data: AppData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  cache = data;
  listeners.forEach((l) => l());
}

function ensureCache(): AppData {
  if (cache) return cache;
  cache = readFromStorage();
  return cache;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): AppData {
  return ensureCache();
}

function getServerSnapshot(): AppData {
  return defaultAppData();
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setAppData(updater: (prev: AppData) => AppData) {
  const prev = ensureCache();
  const next = updater(prev);
  writeToStorage(next);
}

export function resetAppData() {
  writeToStorage(defaultAppData());
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function addCustomer(input: Omit<Customer, "id" | "createdAt" | "updatedAt" | "interactions"> & { interactions?: Interaction[] }): Customer {
  const now = new Date().toISOString();
  const customer: Customer = {
    ...input,
    id: uid(),
    interactions: input.interactions ?? [],
    createdAt: now,
    updatedAt: now,
  };
  setAppData((prev) => ({ ...prev, customers: [customer, ...prev.customers] }));
  return customer;
}

export function updateCustomer(id: string, patch: Partial<Customer>) {
  setAppData((prev) => ({
    ...prev,
    customers: prev.customers.map((c) =>
      c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
    ),
  }));
}

export function deleteCustomer(id: string) {
  setAppData((prev) => ({
    ...prev,
    customers: prev.customers.filter((c) => c.id !== id),
  }));
}

export function addInteraction(customerId: string, input: Omit<Interaction, "id" | "date"> & { date?: string }) {
  const now = new Date().toISOString();
  const interaction: Interaction = {
    id: uid(),
    date: input.date ?? now,
    type: input.type,
    operatorId: input.operatorId,
    scriptStage: input.scriptStage,
    outcome: input.outcome,
    notes: input.notes,
  };
  setAppData((prev) => ({
    ...prev,
    customers: prev.customers.map((c) =>
      c.id === customerId
        ? { ...c, interactions: [interaction, ...c.interactions], updatedAt: now }
        : c
    ),
  }));
  return interaction;
}

export function deleteInteraction(customerId: string, interactionId: string) {
  setAppData((prev) => ({
    ...prev,
    customers: prev.customers.map((c) =>
      c.id === customerId
        ? { ...c, interactions: c.interactions.filter((i) => i.id !== interactionId) }
        : c
    ),
  }));
}

export function addEmployee(input: Omit<Employee, "id" | "createdAt">): Employee {
  const employee: Employee = {
    ...input,
    id: uid(),
    createdAt: new Date().toISOString(),
  };
  setAppData((prev) => ({ ...prev, employees: [...prev.employees, employee] }));
  return employee;
}

export function isUsernameTaken(username: string, exceptId?: string): boolean {
  const u = username.trim().toLowerCase();
  const data = ensureCache();
  return data.employees.some(
    (e) => e.username.toLowerCase() === u && e.id !== exceptId
  );
}

export function updateEmployee(id: string, patch: Partial<Employee>) {
  setAppData((prev) => ({
    ...prev,
    employees: prev.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
  }));
}

export function deleteEmployee(id: string) {
  setAppData((prev) => ({
    ...prev,
    employees: prev.employees.filter((e) => e.id !== id),
    customers: prev.customers.map((c) =>
      c.assignedOperatorId === id ? { ...c, assignedOperatorId: undefined } : c
    ),
  }));
}


export function exportJSON(): string {
  return JSON.stringify(ensureCache(), null, 2);
}

export function importJSON(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as AppData;
    if (!parsed || !Array.isArray(parsed.customers) || !Array.isArray(parsed.employees)) {
      return false;
    }
    writeToStorage({ ...defaultAppData(), ...parsed, version: DATA_VERSION });
    return true;
  } catch {
    return false;
  }
}

export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export function useEmployee(id?: string): Employee | undefined {
  const data = useAppData();
  return data.employees.find((e) => e.id === id);
}

export function useCustomer(id: string): Customer | undefined {
  const data = useAppData();
  return data.customers.find((c) => c.id === id);
}

export const _internal = {
  readFromStorage,
  writeToStorage,
  STORAGE_KEY,
};

export { uid };
