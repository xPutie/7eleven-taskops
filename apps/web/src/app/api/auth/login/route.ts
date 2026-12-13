import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { ensureDemoDataSeeded } from "@/lib/autoSeed";

export async function POST(req: NextRequest) {
  try {
    await ensureDemoDataSeeded();
    const body = await req.json();
    const employeeCode = String(body.employeeCode || "")
      .trim()
      .toUpperCase();
    const password = String(body.password || "");

    if (!employeeCode || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập mã nhân viên và mật khẩu." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { employeeCode },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Mã nhân viên không tồn tại hoặc đã bị khóa." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Mật khẩu không chính xác." },
        { status: 401 }
      );
    }

import { UserRole } from "@/lib/constants";

    const role: UserRole =
      user.role === "ADMIN"
        ? "ADMIN"
        : user.role === "MANAGER"
        ? "MANAGER"
        : "STAFF";

    const token = await signSessionToken({
      userId: user.id,
      employeeCode: user.employeeCode,
      role,
      name: user.name,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        employeeCode: user.employeeCode,
        name: user.name,
        role: user.role,
        shift: user.shift,
        avatarColor: user.avatarColor,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi đăng nhập." },
      { status: 500 }
    );
  }
}
