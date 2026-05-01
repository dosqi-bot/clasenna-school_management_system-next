import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const searchParams = url.search;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!baseUrl) {
      return NextResponse.json({ message: "Server configuration error" }, { status: 500 });
    }

    const res = await fetch(`${baseUrl}/dashboard/tenant-overview${searchParams}`, {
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
