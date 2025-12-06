import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    // forward ke backend
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
      method: "POST",
      body: req.body,
      headers: req.headers,
      // @ts-ignore
      duplex: "half",
    });

    // handle response
    const json = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: json.error },
        { status: response.status }
      );
    }

    return NextResponse.json(json);
  } catch (err: any) {
    return NextResponse.json(
      { message: err.message || "Internal error" },
      { status: 500 }
    );
  }
}
