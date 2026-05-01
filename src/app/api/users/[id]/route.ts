import { NextResponse } from "next/server";
const getBackendConfig = (req: Request) => {
  const authHeader = req.headers.get("Authorization");
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  return { authHeader, baseUrl };
};

type Props = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params;
    const { authHeader, baseUrl } = getBackendConfig(req);
    const id = params.id; 

    if (!baseUrl) return NextResponse.json({ message: "API URL not set" }, { status: 500 });

    const res = await fetch(`${baseUrl}/users/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader || "",
      },
      cache: "no-store"
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
export async function PUT(
  req: Request,
  props: Props
) {
  try {
    const params = await props.params;
    const { authHeader, baseUrl } = getBackendConfig(req);
    const id = params.id;
    
    const formData = await req.formData();

    const res = await fetch(`${baseUrl}/users/${id}`, {
      method: "PUT", 
      headers: {
        "Authorization": authHeader || "",
      },
      body: formData,
    });

    let json;
    try {
       json = await res.json();
    } catch {
       json = { message: "Success/Error without JSON" };
    }

    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
export async function DELETE(
  req: Request,
  props: Props
) {
  try {
    const params = await props.params;
    const { authHeader, baseUrl } = getBackendConfig(req);
    const id = params.id;

    const res = await fetch(`${baseUrl}/users/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader || "",
      },
    });

    if (res.status === 204) {
      return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
    }

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    return NextResponse.json({ message: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}