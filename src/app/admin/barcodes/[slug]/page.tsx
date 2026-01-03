"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation"; // ✅ Next.js 15 Safe
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Loader2 } from "lucide-react";

// Import dari folder parent (admin/barcodes)
import PageForm from "../components/page-form";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";

// Import dari folder admin root
import { getSidebar } from "../../page.config";

export default function DetailPage() {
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

  // 2. Fetch Data Detail
  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const tokenRaw = localStorage.getItem("user_data");
        const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

        const res = await fetch(`${apiPath}/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();

        if (json.data) {
          setData(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch detail", error);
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
        defaultValues={data}
        isDetail={true} // Read Only Mode
        breadcrumb={[
          ...breadcrumb,
          { name: `Detail ${title}`, href: pageRoute.details(id) }
        ]}
      />
    </SidebarProvider>
  );
}