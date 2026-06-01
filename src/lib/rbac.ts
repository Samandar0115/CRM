import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { getSession, type SessionPayload } from "./auth";

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new AuthError(401, "Unauthenticated");
  return session;
}

export async function requireRole(...allowed: Role[]): Promise<SessionPayload> {
  const session = await requireSession();
  if (!allowed.includes(session.role)) throw new AuthError(403, "Forbidden");
  return session;
}

export function jsonError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof Error && err.name === "ZodError") {
    return NextResponse.json({ error: "Invalid request", details: JSON.parse(err.message) }, { status: 400 });
  }
  const message = err instanceof Error ? err.message : "Internal Server Error";
  return NextResponse.json({ error: message }, { status: 500 });
}

export function canManageBranch(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.MANAGER;
}

export function isSuperAdmin(role: Role): boolean {
  return role === Role.SUPER_ADMIN;
}
