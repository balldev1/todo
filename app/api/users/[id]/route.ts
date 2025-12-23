import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

type Params = {
  params: {
    id: string;
  };
};

// GET USER BY ID
export async function GET(req: Request, { params }: Params) {
  await dbConnect();

  const user = await User.findById(params.id).select("-password");

  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}

// UPDATE USER
export async function PUT(req: Request, { params }: Params) {
  await dbConnect();

  const body = await req.json();

  const user = await User.findByIdAndUpdate(params.id, body, {
    new: true,
  }).select("-password");

  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}

// DELETE USER
export async function DELETE(req: Request, { params }: Params) {
  await dbConnect();

  const user = await User.findByIdAndDelete(params.id);

  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "User deleted successfully" });
}
