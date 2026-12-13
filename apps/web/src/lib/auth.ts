import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { UserRole } from "./constants";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "7eleven-taskops-dev-secret-key-2026"
);

export const SESSION_COOKIE_NAME = "se_taskops_session";

export interface SessionPayload {
  userId: string;
  employeeCode: string;
  role: UserRole;
  name: string;
}

function normalizeRole(role: unknown): UserRole {
  if (role === "ADMIN") return "ADMIN";
  if (role === "MANAGER") return "MANAGER";
  return "STAFF";
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (!payload.userId || !payload.role) return null;
    return {
      userId: String(payload.userId),
      employeeCode: String(payload.employeeCode),
      role: normalizeRole(payload.role),
      name: String(payload.name),
    };
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      employeeCode: true,
      name: true,
      phone: true,
      role: true,
      shift: true,
      avatarColor: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}
