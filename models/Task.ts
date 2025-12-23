import mongoose, { Schema, Model, models } from "mongoose";

export interface ITask {
  userId: mongoose.Types.ObjectId;
  name: string;
  createdAt: Date;
}

const TaskSchema = new Schema<ITask>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Task: Model<ITask> =
  models.Task || mongoose.model<ITask>("Task", TaskSchema);

export default Task;
