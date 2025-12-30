import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import TaskLog from "@/models/TaskLog";
import { getAuthPayload } from "@/lib/getAuthUser";
import mongoose from "mongoose";

// อัปเดต log ของวันนั้น (1 task / 1 วัน)
export async function POST(req: Request) {
  try {
    const payload = await getAuthPayload();
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { taskId, finishedTime, date } = await req.json();
    if (!taskId || !date || !finishedTime) {
      return NextResponse.json(
        { message: "taskId, finishedTime ,date are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // const day = new Date(date);
    // day.setHours(0, 0, 0, 0);

    const log = await TaskLog.findOneAndUpdate(
      {
        userId: payload.userId,
        taskId: new mongoose.Types.ObjectId(taskId),
        finishedTime: finishedTime,
        date: date,
      },
      { status: "pedding" },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    return NextResponse.json(log, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// ดึง log ทั้งหมด หรือของวันใดวันหนึ่ง
export async function GET(req: Request) {
  try {
    const payload = await getAuthPayload();
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);

    const date = searchParams.get("date");
    const status = searchParams.get("status");
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);

    const skip = (page - 1) * limit;

    await dbConnect();

    const query: any = { userId: payload.userId };

    // filter by date (ทั้งวัน)
    if (date) {
      const day = new Date(date);
      day.setHours(0, 0, 0, 0);
      const next = new Date(day);
      next.setDate(day.getDate() + 1);

      query.date = { $gte: day, $lt: next };
    }

    if (status) {
      query.status = status;
    }

    // ดึงข้อมูล + นับจำนวนทั้งหมด
    const [logs, total] = await Promise.all([
      TaskLog.find(query)
        .populate("taskId", "name")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      TaskLog.countDocuments(query),
    ]);

    return NextResponse.json({
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
