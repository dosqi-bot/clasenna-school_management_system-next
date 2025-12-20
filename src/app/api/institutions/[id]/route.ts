import { NextResponse } from "next/server";

// Helper untuk konfigurasi backend
const getBackendConfig = (req: Request) => {
  const authHeader = req.headers.get("Authorization");
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  return { authHeader, baseUrl };
};

// 1. GET DETAIL (Untuk Form Edit)
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { authHeader, baseUrl } = getBackendConfig(req);
    const id = params.id; 

    if (!baseUrl) return NextResponse.json({ message: "API URL not set" }, { status: 500 });

    const res = await fetch(`${baseUrl}/institutions/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader || "",
      },
      cache: "no-store"
    });

    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// 2. PUT (Untuk Update/Edit User)
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { authHeader, baseUrl } = getBackendConfig(req);
    const id = params.id;
    
    const formData = await req.formData();

    const res = await fetch(`${baseUrl}/institutions/${id}`, {
      method: "PUT", 
      headers: {
        "Authorization": authHeader || "",
      },
      body: formData,
    });

    let json;
    try {
       json = await res.json();
    } catch (e) {
       json = { message: "Success/Error without JSON" };
    }

    return NextResponse.json(json, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// 3. DELETE (Untuk Hapus User)
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { authHeader, baseUrl } = getBackendConfig(req);
    const id = params.id;

    const res = await fetch(`${baseUrl}/institutions/${id}`, {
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
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}