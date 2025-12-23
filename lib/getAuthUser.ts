// lib/getAuthUser.ts
import { cookies } from "next/headers";
import { verifyToken } from "./decoded";

export async function getAuthPayload() {
  const cookieStore = await cookies();
  const token = cookieStore.get("not_token_bro")?.value;
  return verifyToken(token);
}
