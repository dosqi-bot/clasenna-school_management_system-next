import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const searchParams = url.search;
    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      return NextResponse.json({ message: "Server configuration error" }, { status: 500 });
    }

    const response = await fetch(`${baseUrl}/users${searchParams}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      cache: "no-store", // Agar data selalu update (tidak dicache)
    });

    const json = await response.json();

    if (!response.ok) {
      return NextResponse.json(json, { status: response.status });
    }

    return NextResponse.json(json);
  } catch (err: any) {
    return NextResponse.json({ message: err.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!baseUrl) {
      return NextResponse.json({ message: "Server configuration error" }, { status: 500 });
    }

    const response = await fetch(`${baseUrl}/users`, {
      method: "POST",
      headers: {
        "Authorization": authHeader || "",
        // Biarkan Content-Type otomatis (multipart/form-data)
      },
      body: formData,
    });

    let json;
    try {
      json = await response.json();
    } catch (e) {
      json = { error: "Invalid backend response" };
    }

    if (!response.ok) {
      return NextResponse.json(
        { message: json.message || json.error || "Failed to save data" },
        { status: response.status }
      );
    }

    return NextResponse.json(json);
  } catch (err: any) {
    console.error("API Route Error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server aplikasi" },
      { status: 500 }
    );
  }
}