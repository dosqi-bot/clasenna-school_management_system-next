import { NextResponse } from "next/server";

// Type definition untuk menangani parameter dinamis
type Props = {
  params: Promise<{ id: string }>;
};

// 1. GET Detail (Untuk halaman Edit/Detail)
export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params; // Wajib await di Next.js 15
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/attendance-logs/${params.id}`, {
      headers: { "Authorization": authHeader || "" },
      cache: "no-store",
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// 2. DELETE (Untuk Hapus Data)
export async function DELETE(req: Request, props: Props) {
  try {
    const params = await props.params;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    console.log(`🗑️ Deleting Log ID: ${params.id}`);

    // Panggil Backend
    const res = await fetch(`${baseUrl}/attendance-logs/${params.id}`, {
      method: "DELETE",
      headers: { "Authorization": authHeader || "" },
    });

    // Handle respon 204 No Content (Sukses tanpa body)
    if (res.status === 204) {
      return NextResponse.json({ message: "Deleted successfully" });
    }

    // Handle respon JSON biasa
    const json = await res.json();
    
    if (!res.ok) {
        console.error("Backend Error:", json);
        // Teruskan status error dari backend (misal 404 dari backend)
        return NextResponse.json(json, { status: res.status });
    }

    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    console.error("Next.js API Error:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// 3. PUT (Untuk Update Data jika perlu)
export async function PUT(req: Request, props: Props) {
  try {
    const params = await props.params;
    const body = await req.json();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/attendance-logs/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": authHeader || "" },
      body: JSON.stringify(body),
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}