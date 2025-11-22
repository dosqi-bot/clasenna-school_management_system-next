"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";
import { getSidebar } from "../../page.config";
import { useEffect, useState } from "react"; // 1. Import useEffect & useState

export default function AddFormPage() {
  // 2. State untuk menyimpan data sidebar (agar memicu render ulang saat data siap)
  const [sidebar, setSidebar] = useState<any>(null);

  // 3. Gunakan useEffect agar localStorage hanya diakses di Browser (Client Side)
  useEffect(() => {
    // Logika ini DIJAMIN hanya jalan di browser
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);

    // const tenantRaw = localStorage.getItem("tenant_data") || "[]";
    // const tenantData = JSON.parse(tenantRaw);

    // Generate sidebar berdasarkan data user
    const sidebarData = getSidebar(apiPath, userData); 
    setSidebar(sidebarData);
  }, []);

  // 4. Tampilkan "Loading" atau null selama sidebar belum siap
  // Ini mencegah error render mismatch antara server & client
  if (!sidebar) return null; 

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <PageForm
        breadcrumb={[
          ...breadcrumb,
          { name: `Add ${title}`, href: pageRoute.add },
        ]}
      />
    </SidebarProvider>
  );
}