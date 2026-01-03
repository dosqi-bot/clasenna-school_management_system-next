"use client";

import { useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";
import { getSidebar } from "../../page.config";

export default function AddPage() {
  const [sidebar, setSidebar] = useState<any>(null);

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    // Gunakan apiPath dari module roles agar sidebar aktif di menu yang benar
    setSidebar(getSidebar(apiPath, userData));
  }, []);

  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <PageForm
        breadcrumb={[
          ...breadcrumb,
          { name: `Create ${title}`, href: pageRoute.add }
        ]}
      />
    </SidebarProvider>
  );
}