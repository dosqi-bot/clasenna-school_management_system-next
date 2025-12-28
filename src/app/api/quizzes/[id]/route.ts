import { NextResponse } from "next/server";

// ⚠️ WAJIB: Definisi Tipe untuk Next.js 15
type Props = {
  params: Promise<{ id: string }>;
};

// 1. GET DETAIL
export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params; // <--- WAJIB AWAIT
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/quizzes/${params.id}`, {
      headers: { "Authorization": authHeader || "" }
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
    const params = await props.params; // <--- WAJIB AWAIT
    const body = await req.json();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/quizzes/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": authHeader || "" },
      body: JSON.stringify(body)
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
    const params = await props.params; // <--- WAJIB AWAIT
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/quizzes/${params.id}`, {
      method: "DELETE",
      headers: { "Authorization": authHeader || "" }
    });

    if (res.status === 204) return NextResponse.json({ message: "Deleted" });
    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}