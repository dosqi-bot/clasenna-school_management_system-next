import { NextResponse } from "next/server";

type Props = {
  params: Promise<{ id: string }>;
};

// GET DETAIL (Ini yang error saat Edit)
export async function GET(req: Request, props: Props) {
  try {
    const params = await props.params; // Wajib await di Next.js 15
    const authHeader = req.headers.get("Authorization");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    // 1. Cek URL yang ditembak (Lihat di Terminal VS Code)
    const targetUrl = `${baseUrl}/qrs/${params.id}`;
    console.log("🔍 Fetching Detail to:", targetUrl);

    const res = await fetch(targetUrl, {
      method: "GET",
      headers: { "Authorization": authHeader || "" },
      cache: "no-store",
    });

    // 2. Ambil sebagai TEXT dulu, jangan langsung JSON
    const textData = await res.text();
    
    // 3. Cek Status Code
    if (!res.ok) {
        console.log("❌ Error Backend:", res.status, textData);
        // Jika 404, kemungkinan endpoint salah (misal harusnya /qr bukan /qrs)
    }

    // 4. Coba Parse JSON
    try {
        const json = JSON.parse(textData);
        return NextResponse.json(json, { status: res.status });
    } catch (e) {
        console.error("💥 Gagal Parse JSON. Raw Data:", textData);
        return NextResponse.json({ message: "Backend error (Not JSON)", raw: textData }, { status: 500 });
    }

  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// PUT UPDATE (Simpan Edit)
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
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// DELETE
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
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}