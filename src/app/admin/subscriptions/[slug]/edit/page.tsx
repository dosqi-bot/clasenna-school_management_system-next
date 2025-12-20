"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { getSidebar } from "../../../page.config";
import { apiPath, breadcrumb, pageRoute, title } from "../../page.config";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function EditFormPage() {
  const [sidebar, setSidebar] = useState<any>(null);
  const params = useParams();
  const router = useRouter();

  // Menangani slug array atau string tunggal
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  const [dataInput, setDataInput] = useState();

  const fetchDataByID = async (id: any) => {
    try {
      const userRaw = localStorage.getItem("user_data") || "{}";
      const userData = JSON.parse(userRaw);
      const token = userData.token || userData.access_token || "";

      const res = await fetch(`${apiPath}/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        credentials: "include",
      });

      if (res.status === 401) {
        toast.error("Session expired. Please log in again.");
        router.push("/auth/login");
        return;
      }

      // 🛠️ DEBUGGING: Baca sebagai Text dulu, jangan langsung JSON
      const textData = await res.text();
      console.log("🔍 SERVER RESPONSE (RAW):", textData); // <--- LIHAT INI DI CONSOLE BROWSER

      if (!res.ok) {
        throw new Error(`Fetch failure: ${res.status} - ${textData}`);
      }

      // Coba Parse Manual
      let json;
      try {
        json = JSON.parse(textData);
      } catch (err) {
        console.error("❌ Bukan JSON valid:", textData);
        return; // Stop jika bukan JSON
      }

      // Ambil datanya (handle struktur { data: ... } atau langsung object)
      const data = json.data || json;

      if (data) {
        console.log("✅ Data siap di-set:", data);
        setDataInput(data);
      }

    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal mengambil data edit");
    }
  };

  useEffect(() => {
    // 3. Setup Sidebar & Load Data di useEffect
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);

    const sidebarData = getSidebar(apiPath, userData);
    setSidebar(sidebarData);

    if (slug) {
      fetchDataByID(slug);
    }
  }, []);

  // ⛔ Hindari render sebelum sidebar siap
  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <PageForm
        id={slug}
        defaultValues={dataInput}
        breadcrumb={[
          ...breadcrumb,
          { name: `Edit ${title}`, href: pageRoute.edit(slug ?? "") },
        ]}
      />
    </SidebarProvider>
  );
}