"use client";

import { useEffect, useState } from "react"; // 1. Tambah Import ini
import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";
import { getSidebar } from "../../page.config";

export default function AddFormPage() {
  // 2. Gunakan State untuk menyimpan data sidebar
  const [sidebar, setSidebar] = useState<any>(null);

  // 3. Pindahkan logika localStorage ke dalam useEffect
  useEffect(() => {
    // Kode di sini hanya akan jalan di Browser (aman dari error server)
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);

    // Generate sidebar setelah data user didapat
    const sidebarData = getSidebar(apiPath, userData);
    setSidebar(sidebarData);
  }, []);

  // 4. Cegah render sebelum data sidebar siap (Mencegah error layout)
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