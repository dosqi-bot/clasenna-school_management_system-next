import { NextResponse } from "next/server";

type Props = {
  params: Promise<{ id: string }>;
};
export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    const targetUrl = `${baseUrl}/qrs/${params.id}`;

    const res = await fetch(targetUrl, {
      method: "GET",
      headers: { "Authorization": authHeader || "" },
      cache: "no-store",
    });
    const textData = await res.text();
    if (!res.ok) {
      return NextResponse.json({ message: "Request to backend failed", status: res.status, raw: textData }, { status: res.status });
    }
    try {
      const json = JSON.parse(textData);
      return NextResponse.json(json, { status: res.status });
    } catch {
      return NextResponse.json({ message: "Backend error (Not JSON)", raw: textData }, { status: 500 });
    }

  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
export async function PUT(req: Request, props: Props) {
  try {
    const params = await props.params;
    const body = await req.json();
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/qrs/${params.id}`, {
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
export async function DELETE(req: Request, props: Props) {
  try {
    const params = await props.params;
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const res = await fetch(`${baseUrl}/qrs/${params.id}`, {
      method: "DELETE",
      headers: { "Authorization": authHeader || "" },
    });

    if (res.status === 204) return NextResponse.json({ message: "Deleted" });
    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}