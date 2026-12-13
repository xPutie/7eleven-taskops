import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isManagementRole } from "@/lib/constants";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { employeeCode: "asc" }],
    select: {
      id: true,
      employeeCode: true,
      name: true,
      phone: true,
      role: true,
      shift: true,
      avatarColor: true,
      isActive: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Admin hoặc Quản lý mới có quyền thêm tài khoản." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const employeeCode = String(body.employeeCode || "")
      .trim()
      .toUpperCase();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim() || null;
    const password = String(body.password || "123456");
    const role = ["ADMIN", "MANAGER", "STAFF"].includes(body.role)
      ? body.role
      : "STAFF";
    const shift = ["MORNING", "AFTERNOON", "NIGHT"].includes(body.shift)
      ? body.shift
      : "MORNING";
    const avatarColor = String(body.avatarColor || "#008060");

    if (!employeeCode || !name) {
      return NextResponse.json(
        { error: "Mã nhân viên và Họ tên là bắt buộc." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { employeeCode } });
    if (exists) {
      return NextResponse.json(
        { error: `Mã nhân viên ${employeeCode} đã tồn tại.` },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        employeeCode,
        name,
        phone,
        passwordHash,
        role,
        shift,
        avatarColor,
      },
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

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "Không thể tạo nhân viên mới." },
      { status: 500 }
    );
  }
}
