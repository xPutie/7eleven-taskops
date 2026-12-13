import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding 7-Eleven TaskOps database...");

  const passwordHash = await bcrypt.hash("123456", 10);

  // 1. Users: Putie (ADMIN), Trịnh Thanh Lương (MANAGER), plus demo accounts
  const putieHash = await bcrypt.hash("123456", 10);
  await prisma.user.upsert({
    where: { employeeCode: "PUTIE" },
    update: { role: "ADMIN", passwordHash: putieHash },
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

  const friendHash = await bcrypt.hash("Ttl5112002@", 10);
  await prisma.user.upsert({
    where: { employeeCode: "TRINHTHANHLUONG5112002@GMAIL.COM" },
    update: { role: "MANAGER", passwordHash: friendHash },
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

  await prisma.user.upsert({
    where: { employeeCode: "AD01" },
    update: { role: "ADMIN" },
    create: {
      employeeCode: "AD01",
      name: "Admin Hệ thống",
      phone: "0900000001",
      passwordHash,
      role: "ADMIN",
      shift: "MORNING",
      avatarColor: "#0F172A",
    },
  });

  const manager = await prisma.user.upsert({
    where: { employeeCode: "QL01" },
    update: { role: "MANAGER" },
    create: {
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
    const u = await prisma.user.upsert({
      where: { employeeCode: s.employeeCode },
      update: {},
      create: {
        ...s,
        passwordHash,
        role: "STAFF",
      },
    });
    staffUsers.push(u);
  }

  // 2. Shift Task Templates (7-Eleven Store Operations)
  const existingTemplates = await prisma.taskTemplate.count();
  if (existingTemplates === 0) {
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
            "Rà soát toàn bộ kệ Fresh Food, tách hàng cận date (giảm giá hoặc hủy theo quy định).",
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
          title: "Lau dọn quầy thu ngân & sắp xếp kệ kẹo/thẻ",
          description:
            "Vệ sinh mặt kính POS, máy quét mã vạch và sắp xếp lại kệ hàng trước quầy.",
          category: "Quầy thu ngân & POS",
          shift: "AFTERNOON",
          defaultDurationMinutes: 30,
          priority: "MEDIUM",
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
        {
          title: "Lau sàn toàn cửa hàng & đổ rác khu vực ăn uống",
          description:
            "Quét, lau sàn bằng dung dịch khử khuẩn, thay túi rác và lau bàn ghế khách ngồi.",
          category: "Vệ sinh & Máy móc",
          shift: "NIGHT",
          defaultDurationMinutes: 45,
          priority: "MEDIUM",
          requirePhoto: true,
        },
      ],
    });
  }

  // 3. Seed realistic tasks (past 6 days + today) if empty
  const existingTasks = await prisma.task.count();
  if (existingTasks === 0) {
    const now = new Date();
    const hoursFromNow = (h: number) =>
      new Date(now.getTime() + h * 60 * 60 * 1000);
    const daysAgo = (d: number, hourOffset = 0) =>
      new Date(now.getTime() - d * 24 * 60 * 60 * 1000 + hourOffset * 3600000);

    // Historical completed tasks for 7-day trend & staff KPI leaderboard
    const historicalTasks = [
      // NV01 (Lan Anh) - High performer (100% on-time)
      {
        title: "Vệ sinh máy Slurpee sáng",
        category: "Vệ sinh & Máy móc",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "HIGH",
        deadline: daysAgo(5, 2),
        startedAt: daysAgo(5, 0),
        submittedAt: daysAgo(5, 1),
        completedAt: daysAgo(5, 1.2),
        isLate: false,
        assigneeId: staffUsers[0].id,
      },
      {
        title: "Kiểm tra HSD sữa tươi & yogurt",
        category: "Kiểm kê & HSD",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "HIGH",
        deadline: daysAgo(4, 3),
        startedAt: daysAgo(4, 1),
        submittedAt: daysAgo(4, 2),
        completedAt: daysAgo(4, 2.2),
        isLate: false,
        assigneeId: staffUsers[0].id,
      },
      {
        title: "Châm hàng tủ nước giải khát",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(2, 4),
        startedAt: daysAgo(2, 1),
        submittedAt: daysAgo(2, 3),
        completedAt: daysAgo(2, 3.3),
        isLate: false,
        assigneeId: staffUsers[0].id,
      },
      {
        title: "Sắp xếp kệ snack & mì ly",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "LOW",
        deadline: daysAgo(1, 3),
        startedAt: daysAgo(1, 1),
        submittedAt: daysAgo(1, 2.5),
        completedAt: daysAgo(1, 2.7),
        isLate: false,
        assigneeId: staffUsers[0].id,
      },

      // NV02 (Hoàng Nam) - Good, 1 late
      {
        title: "Nhận hàng kho lạnh buổi sáng",
        category: "An toàn & Kho",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "HIGH",
        deadline: daysAgo(5, 2),
        startedAt: daysAgo(5, 0.5),
        submittedAt: daysAgo(5, 1.5),
        completedAt: daysAgo(5, 1.7),
        isLate: false,
        assigneeId: staffUsers[1].id,
      },
      {
        title: "Vệ sinh khu vực máy pha cà phê",
        category: "Vệ sinh & Máy móc",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(3, 2),
        startedAt: daysAgo(3, 1.5),
        submittedAt: daysAgo(3, 2.5), // late by 30m
        completedAt: daysAgo(3, 2.8),
        isLate: true,
        redoCount: 1,
        assigneeId: staffUsers[1].id,
      },
      {
        title: "Châm đá viên & ly nhựa",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(1, 2),
        startedAt: daysAgo(1, 0.5),
        submittedAt: daysAgo(1, 1.5),
        completedAt: daysAgo(1, 1.8),
        isLate: false,
        assigneeId: staffUsers[1].id,
      },

      // NV03 (Thảo Vy) - Afternoon shift
      {
        title: "Kiểm tra nhiệt độ tủ Oden & bánh bao",
        category: "Vệ sinh & Máy móc",
        shift: "AFTERNOON",
        status: "COMPLETED",
        priority: "HIGH",
        deadline: daysAgo(4, 2),
        startedAt: daysAgo(4, 0.5),
        submittedAt: daysAgo(4, 1.2),
        completedAt: daysAgo(4, 1.5),
        isLate: false,
        assigneeId: staffUsers[2].id,
      },
      {
        title: "Lau kính cửa ra vào & quầy POS",
        category: "Quầy thu ngân & POS",
        shift: "AFTERNOON",
        status: "COMPLETED",
        priority: "LOW",
        deadline: daysAgo(2, 2),
        startedAt: daysAgo(2, 1),
        submittedAt: daysAgo(2, 1.8),
        completedAt: daysAgo(2, 2.0),
        isLate: false,
        assigneeId: staffUsers[2].id,
      },
      {
        title: "Kiểm kê thẻ cào & phụ kiện điện thoại",
        category: "Quầy thu ngân & POS",
        shift: "AFTERNOON",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(1, 3),
        startedAt: daysAgo(1, 1),
        submittedAt: daysAgo(1, 2.5),
        completedAt: daysAgo(1, 2.8),
        isLate: false,
        assigneeId: staffUsers[2].id,
      },

      // NV04 (Đức Thịnh) - Night shift, needs improvement
      {
        title: "Lau sàn & khử khuẩn khu vực ăn uống",
        category: "Vệ sinh & Máy móc",
        shift: "NIGHT",
        status: "COMPLETED",
        priority: "MEDIUM",
        deadline: daysAgo(3, 2),
        startedAt: daysAgo(3, 1.8),
        submittedAt: daysAgo(3, 2.6),
        completedAt: daysAgo(3, 3.0),
        isLate: true,
        assigneeId: staffUsers[3].id,
      },
      {
        title: "Chốt sổ két tiền mặt ca đêm",
        category: "Quầy thu ngân & POS",
        shift: "NIGHT",
        status: "COMPLETED",
        priority: "HIGH",
        deadline: daysAgo(2, 2),
        startedAt: daysAgo(2, 0.5),
        submittedAt: daysAgo(2, 1.5),
        completedAt: daysAgo(2, 1.7),
        isLate: false,
        assigneeId: staffUsers[3].id,
      },
    ];

    for (const ht of historicalTasks) {
      await prisma.task.create({
        data: {
          ...ht,
          description: "Công việc vận hành định kỳ theo tiêu chuẩn cửa hàng 7-Eleven.",
          requirePhoto: true,
          creatorId: manager.id,
        },
      });
    }

    // Today's active tasks (TODO, IN_PROGRESS, PENDING_REVIEW, OVERDUE)
    const activeTasks = [
      {
        title: "Châm hàng tủ mát nước ngọt & bia (FIFO)",
        description:
          "Đảm bảo hàng mới xếp phía sau, mặt nhãn quay ra ngoài, chụp ảnh toàn cảnh tủ mát sau khi xếp.",
        category: "Tủ mát & Châm hàng",
        shift: "MORNING",
        status: "IN_PROGRESS",
        priority: "HIGH",
        deadline: hoursFromNow(0.4), // 24 mins left -> triggers 30m reminder!
        startedAt: hoursFromNow(-0.5),
        assigneeId: staffUsers[0].id,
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
      },
      {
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
      },
      {
        title: "Sắp xếp lại kho khô & kiểm đếm thùng mì",
        description: "Xếp gọn thùng carton theo mã hàng, không để chắn lối thoát hiểm.",
        category: "An toàn & Kho",
        shift: "AFTERNOON",
        status: "TODO",
        priority: "MEDIUM",
        deadline: hoursFromNow(3),
        assigneeId: staffUsers[2].id,
      },
      {
        title: "Lau sạch quầy Oden & thay nước dùng mới",
        description: "Vệ sinh khay inox, châm thêm viên Oden và chụp ảnh quầy.",
        category: "Vệ sinh & Máy móc",
        shift: "NIGHT",
        status: "TODO",
        priority: "HIGH",
        deadline: hoursFromNow(-0.5), // Overdue!
        assigneeId: staffUsers[3].id,
      },
    ];

    for (const at of activeTasks) {
      const created = await prisma.task.create({
        data: {
          ...at,
          requirePhoto: true,
          creatorId: manager.id,
        },
      });

      // Add a sample SVG placeholder photo for PENDING_REVIEW task
      if (at.status === "PENDING_REVIEW") {
        await prisma.taskPhoto.create({
          data: {
            taskId: created.id,
            imageUrl: "/sample-report.svg",
            caption: "Đã vệ sinh sạch sẽ 2 vòi Slurpee và khay hứng.",
            uploadedById: staffUsers[1].id,
          },
        });
      }
    }

    // Seed initial notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: manager.id,
          type: "TASK_ASSIGNED",
          title: "Có báo cáo ảnh chờ duyệt",
          message: "Hoàng Nam đã gửi ảnh báo cáo cho việc: Vệ sinh máy Slurpee & lau khay hứng.",
        },
        {
          userId: staffUsers[0].id,
          type: "REMINDER_30M",
          title: "Sắp đến hạn hoàn thành",
          message: "Việc 'Châm hàng tủ mát nước ngọt & bia (FIFO)' còn dưới 30 phút nữa đến deadline!",
        },
        {
          userId: staffUsers[3].id,
          type: "OVERDUE",
          title: "Công việc đã quá hạn!",
          message: "Việc 'Lau sạch quầy Oden & thay nước dùng mới' đã trễ deadline. Vui lòng hoàn thành ngay.",
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
