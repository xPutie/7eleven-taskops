import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { ensureDemoDataSeeded } from "@/lib/autoSeed";

const AVATAR_COLORS = ["#008060", "#F47920", "#0369A1", "#7C3AED", "#DC2626"];

export async function POST(req: NextRequest) {
  try {
    await ensureDemoDataSeeded();
    const body = await req.json();

    const employeeCode = String(body.employeeCode || "")
      .trim()
      .toUpperCase();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim() || null;
    const password = String(body.password || "");
    const shift = ["MORNING", "AFTERNOON", "NIGHT"].includes(body.shift)
      ? body.shift
      : "MORNING";

    if (!employeeCode || !name || !password) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ Mã nhân viên, Họ tên và Mật khẩu." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu phải có ít nhất 6 ký tự." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { employeeCode } });
    if (exists) {
      return NextResponse.json(
        { error: `Mã nhân viên ${employeeCode} đã được đăng ký.` },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const avatarColor =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await prisma.user.create({
      data: {
        employeeCode,
        name,
        phone,
        passwordHash,
        role: "STAFF",
        shift,
        avatarColor,
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      employeeCode: user.employeeCode,
      role: "STAFF",
      name: user.name,
    });

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          employeeCode: user.employeeCode,
          name: user.name,
          role: user.role,
          shift: user.shift,
          avatarColor: user.avatarColor,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi đăng ký tài khoản." },
      { status: 500 }
    );
  }
}
