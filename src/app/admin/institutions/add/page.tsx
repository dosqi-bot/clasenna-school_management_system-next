"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";
import { getSidebar } from "../../page.config";
import { useEffect, useState } from "react"; // 1. Tambah import ini

export default function AddFormPage() {
  // 2. Gunakan State untuk sidebar
  const [sidebar, setSidebar] = useState<any>(null);

  // 3. Pindahkan logika LocalStorage ke useEffect
  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);

    // Ambil sidebar data setelah komponen mount di browser
    const sidebarData = getSidebar(apiPath, userData);
    setSidebar(sidebarData);
  }, []);

  // 4. Cegah render sebelum sidebar siap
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