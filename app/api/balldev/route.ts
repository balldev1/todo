import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({
      message: "คุณสามารถเชื่อมต่อระบบ Avartar ได้แล้ว let'go 🎉",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message + "บักคนซั่ว" },
      { status: 500 }
    );
  }
}
