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
      { status: "pending" },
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
// export async function GET(req: Request) {
//   try {
//     const payload = await getAuthPayload();
//     if (!payload) {
//       return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
//     }

//     const { searchParams } = new URL(req.url);
//     const name = searchParams.get("name");
//     const status = searchParams.get("status");
//     const date = searchParams.get("searchDate");
//     const dateFinished = searchParams.get("searchDateFinished");
//     const page = Number(searchParams.get("page") || 1);
//     const limit = Number(searchParams.get("limit") || 10);
//     const skip = (page - 1) * limit;

//     await dbConnect();

//     const pipeline: any[] = [
//       {
//         $match: {
//           userId: new mongoose.Types.ObjectId(payload.userId),
//           ...(status && { status }),
//         },
//       },
//       {
//         $lookup: {
//           from: "tasks",
//           localField: "taskId",
//           foreignField: "_id",
//           as: "task",
//         },
//       },
//       { $unwind: "$task" },
//     ];

//     if (name) {
//       pipeline.push({
//         $match: {
//           "task.name": { $regex: name, $options: "i" },
//         },
//       });
//     }

//     if (date) {
//       const day = new Date(date);
//       day.setUTCHours(0, 0, 0, 0);

//       const next = new Date(day);
//       next.setUTCDate(day.getUTCDate() + 1);

//       pipeline.unshift({
//         $match: {
//           date: { $gte: day, $lt: next },
//         },
//       });
//     }

//     if (dateFinished) {
//       const day = new Date(dateFinished);
//       day.setUTCHours(0, 0, 0, 0);

//       const next = new Date(day);
//       next.setUTCDate(day.getUTCDate() + 1);

//       pipeline.unshift({
//         $match: {
//           finishedTime: { $gte: day, $lt: next },
//         },
//       });
//     }

//     pipeline.push({ $sort: { date: -1 } }, { $skip: skip }, { $limit: limit });

//     const countPipeline = pipeline.filter(
//       (p) => !p.$skip && !p.$limit && !p.$sort
//     );
//     countPipeline.push({ $count: "total" });

//     const [data, count] = await Promise.all([
//       TaskLog.aggregate(pipeline),
//       TaskLog.aggregate(countPipeline),
//     ]);

//     return NextResponse.json({
//       data,
//       pagination: {
//         page,
//         limit,
//         total: count[0]?.total || 0,
//         totalPages: Math.ceil((count[0]?.total || 0) / limit),
//       },
//     });
//   } catch (err: any) {
//     return NextResponse.json({ message: err.message }, { status: 500 });
//   }
// }

export async function GET(req: Request) {
  try {
    const payload = await getAuthPayload();
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const name = searchParams.get("name");
    const status = searchParams.get("status");
    const date = searchParams.get("searchDate");
    const dateFinished = searchParams.get("searchDateFinished");
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);
    const skip = (page - 1) * limit;

    await dbConnect();

    /* -------------------- base match -------------------- */
    const match: any = {
      userId: new mongoose.Types.ObjectId(payload.userId),
      ...(status && { status }),
    };

    if (date) {
      const day = new Date(date);
      day.setUTCHours(0, 0, 0, 0);
      const next = new Date(day);
      next.setUTCDate(day.getUTCDate() + 1);
      match.date = { $gte: day, $lt: next };
    }

    if (dateFinished) {
      const day = new Date(dateFinished);
      day.setUTCHours(0, 0, 0, 0);
      const next = new Date(day);
      next.setUTCDate(day.getUTCDate() + 1);
      match.finishedTime = { $gte: day, $lt: next };
    }

    /* -------------------- pipeline -------------------- */
    const pipeline: any[] = [
      { $match: match },

      {
        $lookup: {
          from: "tasks",
          localField: "taskId",
          foreignField: "_id",
          as: "task",
        },
      },
      { $unwind: "$task" },

      ...(name
        ? [
            {
              $match: {
                "task.name": { $regex: name, $options: "i" },
              },
            },
          ]
        : []),

      {
        $facet: {
          /* ---------- data (paginate) ---------- */
          data: [{ $sort: { date: -1 } }, { $skip: skip }, { $limit: limit }],

          /* ---------- total count ---------- */
          totalCount: [{ $count: "total" }],

          /* ---------- summary by status ---------- */
          statusSummary: [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ];

    const result = await TaskLog.aggregate(pipeline);

    const total = result[0].totalCount[0]?.total || 0;

    const summary: any = {
      success: 0,
      pending: 0,
      reject: 0,
      fail: 0,
    };

    result[0].statusSummary.forEach((s: any) => {
      summary[s._id] = s.count;
    });

    return NextResponse.json({
      data: result[0].data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
