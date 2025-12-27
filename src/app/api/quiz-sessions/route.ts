import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const searchParams = url.search;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Fetch ke Backend: GET /quiz-sessions
    const res = await fetch(`${baseUrl}/quiz-sessions${searchParams}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader || "",
      },
      cache: "no-store",
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}