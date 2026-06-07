"use client";

import { useEffect, useState } from "react";
import { setAppData, useAppData } from "./storage";
import type { Employee, SessionInfo } from "./types";

const DATA_VERSION = 2;

export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(password));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export interface LoginResult {
  ok: boolean;
  error?: string;
  user?: Employee;
  mustChangePassword?: boolean;
}

export async function login(username: string, password: string): Promise<LoginResult> {
  const u = username.trim().toLowerCase();
  if (!u || !password) {
    return { ok: false, error: "Login va parolni kiriting" };
  }
  const hash = await hashPassword(password);
  let result: LoginResult = { ok: false, error: "Login yoki parol noto'g'ri" };

  setAppData((prev) => {
    const emp = prev.employees.find(
      (e) => e.username.toLowerCase() === u && e.passwordHash === hash
    );
    if (!emp) return prev;
    if (!emp.active) {
      result = { ok: false, error: "Akkaunt faolsizlantirilgan" };
      return prev;
    }
    const session: SessionInfo = {
      userId: emp.id,
      loginAt: new Date().toISOString(),
    };
    result = {
      ok: true,
      user: emp,
      mustChangePassword: emp.mustChangePassword,
    };
    return { ...prev, session, version: DATA_VERSION };
  });

  return result;
}

export function logout() {
  setAppData((prev) => ({ ...prev, session: undefined }));
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 4) {
    return { ok: false, error: "Yangi parol kamida 4 ta belgidan iborat bo'lsin" };
  }
  const currentHash = await hashPassword(currentPassword);
  const newHash = await hashPassword(newPassword);
  let result: { ok: boolean; error?: string } = { ok: false, error: "Joriy parol noto'g'ri" };

  setAppData((prev) => {
    const emp = prev.employees.find((e) => e.id === userId);
    if (!emp || emp.passwordHash !== currentHash) return prev;
    result = { ok: true };
    return {
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === userId
          ? { ...e, passwordHash: newHash, mustChangePassword: false }
          : e
      ),
    };
  });

  return result;
}

export async function resetPasswordByManager(
  managerId: string,
  targetUserId: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 4) {
    return { ok: false, error: "Parol kamida 4 ta belgidan iborat bo'lsin" };
  }
  const newHash = await hashPassword(newPassword);
  let result: { ok: boolean; error?: string } = {
    ok: false,
    error: "Faqat boshqaruvchi parolni tiklashi mumkin",
  };

  setAppData((prev) => {
    const mgr = prev.employees.find((e) => e.id === managerId);
    if (!mgr || mgr.role !== "manager") return prev;
    const target = prev.employees.find((e) => e.id === targetUserId);
    if (!target) {
      result = { ok: false, error: "Xodim topilmadi" };
      return prev;
    }
    result = { ok: true };
    return {
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === targetUserId
          ? { ...e, passwordHash: newHash, mustChangePassword: true }
          : e
      ),
    };
  });

  return result;
}

export function useCurrentUser(): Employee | undefined {
  const data = useAppData();
  const id = data.session?.userId;
  if (!id) return undefined;
  return data.employees.find((e) => e.id === id);
}

export function useRequireAuth() {
  const data = useAppData();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return {
    ready,
    user: ready ? data.employees.find((e) => e.id === data.session?.userId) : undefined,
    isAuthenticated: ready && !!data.session?.userId,
  };
}
