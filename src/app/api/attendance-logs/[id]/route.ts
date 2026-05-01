import { NextResponse } from "next/server";
type Props = {
  params: Promise<{ id: string }>;
};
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
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
export async function DELETE(req: Request, props: Props) {
  try {
    const params = await props.params;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/attendance-logs/${params.id}`, {
      method: "DELETE",
      headers: { "Authorization": authHeader || "" },
    });
    if (res.status === 204) {
      return NextResponse.json({ message: "Deleted successfully" });
    }
    const json = await res.json();
    
    if (!res.ok) {
        return NextResponse.json(json, { status: res.status });
    }

    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    console.error("Next.js API Error:", err);
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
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
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}