import { NextResponse } from "next/server";

// 1. GET DETAIL (Untuk menampilkan data saat halaman Edit dibuka)
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Fetch ke Backend: GET /transactions/{id}
    const res = await fetch(`${baseUrl}/transactions/${params.id}`, {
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

// 2. PUT UPDATE (Untuk menyimpan perubahan Edit)
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Fetch ke Backend: PUT /transactions/{id}
    const res = await fetch(`${baseUrl}/transactions/${params.id}`, {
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

// 3. DELETE (Untuk menghapus data)
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // Fetch ke Backend: DELETE /transactions/{id}
    const res = await fetch(`${baseUrl}/transactions/${params.id}`, {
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