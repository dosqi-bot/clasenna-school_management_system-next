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

    // Panggil Endpoint Backend untuk Institutions
    const response = await fetch(`${baseUrl}/institutions${searchParams}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      cache: "no-store",
    });

    const json = await response.json();

    if (!response.ok) {
      return NextResponse.json(json, { status: response.status });
    }

    return NextResponse.json(json);
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // Institution biasanya pakai FormData jika ada logo, atau JSON jika text saja.
    // Kode ini support FormData (file upload)
    const formData = await req.formData();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const response = await fetch(`${baseUrl}/institutions`, {
      method: "POST",
      headers: {
        "Authorization": authHeader || "",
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
      return NextResponse.json(json, { status: response.status });
    }

    return NextResponse.json(json);
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}