import { NextResponse } from "next/server";

// 1. GET DETAIL (Untuk Halaman Edit/Detail)
type Props = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Proxy ke Backend: GET /subscriptions/123
    const res = await fetch(`${baseUrl}/subscriptions/${params.id}`, {
      method: "GET",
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

// 2. PUT UPDATE (Untuk Simpan Edit)
export async function PUT(
  req: Request,
  props: Props
) {
  try {
    const params = await props.params;
    const body = await req.json();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Proxy ke Backend: PUT /subscriptions/123
    const res = await fetch(`${baseUrl}/subscriptions/${params.id}`, {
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

// 3. DELETE / ARSIP (Untuk Hapus)
export async function DELETE(
  req: Request,
  props: Props
) {
  try {
    const params = await props.params;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Proxy ke Backend: DELETE /subscriptions/123
    const res = await fetch(`${baseUrl}/subscriptions/${params.id}`, {
      method: "DELETE",
      headers: {
        Authorization: authHeader || "",
      },
    });

    // Handle jika backend return 204 No Content
    if (res.status === 204) {
        return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
    }

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}