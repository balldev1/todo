import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import TaskLog from "@/models/TaskLog";
import { getAuthPayload } from "@/lib/getAuthUser";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getAuthPayload();
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const log = await TaskLog.findOne({
      _id: id,
      userId: payload.userId,
    }).populate("taskId", "name");

    if (!log) {
      return NextResponse.json(
        { message: "Task log not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(log);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getAuthPayload();
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { status } = await req.json();
    if (!status) {
      return NextResponse.json(
        { message: "status is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const updated = await TaskLog.findOneAndUpdate(
      { _id: id, userId: payload.userId },
      { status },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Task log not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getAuthPayload();
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const deleted = await TaskLog.findOneAndDelete({
      _id: id,
      userId: payload.userId,
    });

    if (!deleted) {
      return NextResponse.json(
        { message: "Task log not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
