import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

/**
 * Automatically seeds demo store users, 7-Eleven shift templates, and
 * initial tasks if the database is completely empty (e.g. fresh Vercel Postgres).
 */
export async function ensureDemoDataSeeded() {
  // Always ensure owner Admin (Putie) and Store Manager (friend) exist
  const putieExists = await prisma.user.findUnique({
    where: { employeeCode: "PUTIE" },
    select: { id: true },
  });
  if (!putieExists) {
    const putieHash = await bcrypt.hash("123456", 10);
    await prisma.user.upsert({
      where: { employeeCode: "PUTIE" },
      update: {},
      create: {
        employeeCode: "PUTIE",
        name: "Putie (Admin)",
        phone: "0900000001",
        passwordHash: putieHash,
        role: "ADMIN",
        shift: "MORNING",
        avatarColor: "#0F172A",
      },
    });
  }

  const friendExists = await prisma.user.findUnique({
    where: { employeeCode: "TRINHTHANHLUONG5112002@GMAIL.COM" },
    select: { id: true },
  });
  if (!friendExists) {
    const friendHash = await bcrypt.hash("Ttl5112002@", 10);
    await prisma.user.upsert({
      where: { employeeCode: "TRINHTHANHLUONG5112002@GMAIL.COM" },
      update: {},
      create: {
        employeeCode: "TRINHTHANHLUONG5112002@GMAIL.COM",
        name: "Trịnh Thanh Lương (Quản lý)",
        phone: "0900000002",
        passwordHash: friendHash,
        role: "MANAGER",
        shift: "MORNING",
        avatarColor: "#008060",
      },
    });
  }

  const ad01Exists = await prisma.user.findUnique({
    where: { employeeCode: "AD01" },
    select: { id: true },
  });
  if (ad01Exists) return;

  const userCount = await prisma.user.count();
  if (userCount > 2) return;

  const passwordHash = await bcrypt.hash("123456", 10);

  await prisma.user.create({
    data: {
      employeeCode: "AD01",
      name: "Admin Hệ thống",
      phone: "0900000001",
      passwordHash,
      role: "ADMIN",
      shift: "MORNING",
      avatarColor: "#0F172A",
    },
  });

  const manager = await prisma.user.create({
    data: {
      employeeCode: "QL01",
      name: "Minh Quân (Quản lý)",
      phone: "0901234567",
      passwordHash,
      role: "MANAGER",
      shift: "MORNING",
      avatarColor: "#008060",
    },
  });

  const staffData = [
    {
      employeeCode: "NV01",
      name: "Lan Anh",
      phone: "0902345678",
      shift: "MORNING",
      avatarColor: "#F47920",
    },
    {
      employeeCode: "NV02",
      name: "Hoàng Nam",
      phone: "0903456789",
      shift: "MORNING",
      avatarColor: "#0369A1",
    },
    {
      employeeCode: "NV03",
      name: "Thảo Vy",
      phone: "0904567890",
      shift: "AFTERNOON",
      avatarColor: "#7C3AED",
    },
    {
      employeeCode: "NV04",
      name: "Đức Thịnh",
      phone: "0905678901",
      shift: "NIGHT",
      avatarColor: "#DC2626",
    },
  ];

  const staffUsers = [];
  for (const s of staffData) {
    staffUsers.push(
      await prisma.user.create({
        data: { ...s, passwordHash, role: "STAFF" },
      })
    );
  }

  await prisma.taskTemplate.createMany({
    data: [
      {
        title: "Vệ sinh máy Slurpee & máy cà phê đầu ca",
        description:
          "Lau vòi rót, khay hứng nước, kiểm tra độ lạnh và châm thêm ly/nắp/ống hút.",
        category: "Vệ sinh & Máy móc",
        shift: "MORNING",
        defaultDurationMinutes: 45,
        priority: "HIGH",
        requirePhoto: true,
      },
      {
        title: "Châm hàng tủ mát nước giải khát (FIFO)",
        description:
          "Kéo hàng cũ ra trước, xếp hàng mới vào sau, đảm bảo đủ mặt hàng bán chạy.",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        defaultDurationMinutes: 60,
        priority: "MEDIUM",
        requirePhoto: true,
      },
      {
        title: "Kiểm tra hạn sử dụng (HSD) bánh tươi & sữa",
        description:
          "Rà soát toàn bộ kệ Fresh Food, tách hàng cận date.",
        category: "Kiểm kê & HSD",
        shift: "MORNING",
        defaultDurationMinutes: 40,
        priority: "HIGH",
        requirePhoto: true,
      },
      {
        title: "Kiểm tra quầy Oden, bánh bao & xúc xích",
        description:
          "Đo nhiệt độ tủ hấp, châm nước dùng Oden và bổ sung khay sản phẩm nóng.",
        category: "Vệ sinh & Máy móc",
        shift: "AFTERNOON",
        defaultDurationMinutes: 30,
        priority: "HIGH",
        requirePhoto: true,
      },
      {
        title: "Kiểm kê tiền mặt & đối soát két ca đêm",
        description:
          "Đếm tiền lẻ, chốt số dư két sắt và ghi nhận biên bản bàn giao ca.",
        category: "Quầy thu ngân & POS",
        shift: "NIGHT",
        defaultDurationMinutes: 35,
        priority: "HIGH",
        requirePhoto: true,
      },
    ],
  });

  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 3600000);
  const daysAgo = (d: number) =>
    new Date(now.getTime() - d * 24 * 3600000);

  await prisma.task.createMany({
    data: [
      {
        title: "Vệ sinh máy Slurpee sáng",
        category: "Vệ sinh & Máy móc",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "HIGH",
        deadline: daysAgo(2),
        completedAt: daysAgo(2),
        isLate: false,
        assigneeId: staffUsers[0].id,
        creatorId: manager.id,
      },
      {
        title: "Châm hàng tủ nước giải khát",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(1),
        completedAt: daysAgo(1),
        isLate: false,
        assigneeId: staffUsers[0].id,
        creatorId: manager.id,
      },
      {
        title: "Vệ sinh khu vực máy pha cà phê",
        category: "Vệ sinh & Máy móc",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(1),
        completedAt: daysAgo(1),
        isLate: true,
        redoCount: 1,
        assigneeId: staffUsers[1].id,
        creatorId: manager.id,
      },
      {
        title: "Châm hàng tủ mát nước ngọt & bia (FIFO)",
        description:
          "Đảm bảo hàng mới xếp phía sau, chụp ảnh toàn cảnh tủ mát sau khi xếp.",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        status: "IN_PROGRESS",
        priority: "HIGH",
        deadline: hoursFromNow(0.4),
        startedAt: hoursFromNow(-0.5),
        assigneeId: staffUsers[0].id,
        creatorId: manager.id,
      },
      {
        title: "Kiểm tra hạn sử dụng kệ cơm nắm & sandwich",
        description:
          "Loại bỏ sản phẩm hết hạn trong ngày, chụp ảnh khay hàng đã kiểm tra.",
        category: "Kiểm kê & HSD",
        shift: "MORNING",
        status: "TODO",
        priority: "HIGH",
        deadline: hoursFromNow(1.5),
        assigneeId: staffUsers[0].id,
        creatorId: manager.id,
      },
    ],
  });

  const reviewTask = await prisma.task.create({
    data: {
      title: "Vệ sinh máy Slurpee & lau khay hứng",
      description:
        "Lau sạch 2 vòi rót, kiểm tra độ đặc đá tuyết và chụp ảnh báo cáo.",
      category: "Vệ sinh & Máy móc",
      shift: "MORNING",
      status: "PENDING_REVIEW",
      priority: "HIGH",
      deadline: hoursFromNow(1),
      startedAt: hoursFromNow(-1),
      submittedAt: hoursFromNow(-0.1),
      assigneeId: staffUsers[1].id,
      creatorId: manager.id,
    },
  });

  await prisma.taskPhoto.create({
    data: {
      taskId: reviewTask.id,
      imageUrl: "/sample-report.svg",
      caption: "Đã vệ sinh sạch sẽ 2 vòi Slurpee và khay hứng.",
      uploadedById: staffUsers[1].id,
    },
  });
}
