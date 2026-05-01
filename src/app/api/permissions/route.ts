import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

   
    const targetUrl = `${baseUrl}/roles/master-permissions`; 

    const res = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader || "",
      },
      cache: "no-store",
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}