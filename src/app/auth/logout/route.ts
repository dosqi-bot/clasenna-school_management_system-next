import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("token"); 
  cookieStore.delete("tenant"); 

  return NextResponse.json({ message: "Logout success" });
}