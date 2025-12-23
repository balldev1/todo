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

    const { taskId, date, status } = await req.json();
    if (!taskId || !date || !status) {
      return NextResponse.json(
        { message: "taskId, date, status are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const day = new Date(date);
    day.setHours(0, 0, 0, 0);

    const log = await TaskLog.findOneAndUpdate(
      {
        userId: payload.userId,
        taskId: new mongoose.Types.ObjectId(taskId),
        date: day,
      },
      { status },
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

    await dbConnect();

    const query: any = { userId: payload.userId };

    if (date) {
      const day = new Date(date);
      day.setHours(0, 0, 0, 0);
      const next = new Date(day);
      next.setDate(day.getDate() + 1);

      query.date = { $gte: day, $lt: next };
    }

    const logs = await TaskLog.find(query)
      .populate("taskId", "name")
      .sort({ date: -1 });

    return NextResponse.json(logs);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
