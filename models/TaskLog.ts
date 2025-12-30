import mongoose, { Schema, Model, models } from "mongoose";

export type TaskStatus = "success" | "pedding" | "reject" | "fail";

export interface ITaskLog {
  userId: mongoose.Types.ObjectId;
  taskId: mongoose.Types.ObjectId;
  finishedTime: Date;
  date: Date;
  status: TaskStatus;
  createdAt: Date;
}

const TaskLogSchema = new Schema<ITaskLog>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  taskId: {
    type: Schema.Types.ObjectId,
    ref: "Task",
    required: true,
  },
  finishedTime: {
    type: Date,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["success", "pedding", "reject", "fail"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// ไม่บันทึกซ้ำ 1 task ต่อ 1 วัน ได้แค่ record เดียว
TaskLogSchema.index(
  { userId: 1, taskId: 1, finishedTime: 1, date: 1 },
  { unique: true }
);

const TaskLog: Model<ITaskLog> =
  models.TaskLog || mongoose.model<ITaskLog>("TaskLog", TaskLogSchema);

export default TaskLog;
