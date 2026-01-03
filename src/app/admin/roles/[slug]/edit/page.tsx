"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Loader2 } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";

// 👇 PERBAIKAN IMPORT PATH DI SINI
// Naik 2 level (../../) untuk keluar dari [slug]/edit/ menuju folder 'roles'
import PageForm from "../../components/page-form";
import { apiPath, breadcrumb, pageRoute, title } from "../../page.config";

// Naik 3 level (../../../) untuk keluar dari roles/[slug]/edit/ menuju folder 'admin'
import { getSidebar } from "../../../page.config";

export default function EditPage() {
  const params = useParams();
  const id = params?.slug as string;

  const [sidebar, setSidebar] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 1. Setup Sidebar
  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    setSidebar(getSidebar(apiPath, userData));
  }, []);

  // 2. Fetch Data Role Detail untuk Default Value
  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const tokenRaw = localStorage.getItem("user_data");
        const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

        // Fetch ke API Role Detail
        const res = await fetch(`${apiPath}/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();

        if (json.data) {
          setData(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (!sidebar) return null;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-gray-500" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <PageForm
        id={id}
        defaultValues={data} // Isi form dengan data lama
        isDetail={false} // Mode Edit (Bisa ngetik)
        breadcrumb={[
          ...breadcrumb,
          { name: `Edit ${title}`, href: pageRoute.edit(id) }
        ]}
      />
    </SidebarProvider>
  );
}