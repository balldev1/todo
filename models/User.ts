import mongoose, { Schema, Model, models } from "mongoose";

export interface IUser {
  username: string;
  password: string; 
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const User: Model<IUser> =
  models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
