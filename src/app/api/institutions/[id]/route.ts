import { NextResponse } from "next/server";

// Definisikan tipe params sebagai Promise
type Props = {
  params: Promise<{ id: string }>;
};

// 1. GET DETAIL
export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params; // <--- WAJIB DI-AWAIT
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/institutions/${params.id}`, { // Pakai params.id setelah await
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader || "",
      },
      cache: "no-store",
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// 2. PUT UPDATE
export async function PUT(req: Request, props: Props) {
  try {
    const params = await props.params; // <--- WAJIB DI-AWAIT
    const body = await req.json();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/institutions/${params.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader || "",
      },
      body: JSON.stringify(body),
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// 3. DELETE
export async function DELETE(req: Request, props: Props) {
  try {
    const params = await props.params; // <--- WAJIB DI-AWAIT
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/institutions/${params.id}`, {
      method: "DELETE",
      headers: {
        Authorization: authHeader || "",
      },
    });

    if (res.status === 204) {
      return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
    }

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}