"use client";

import { useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

// Import dari folder parent (admin/barcodes)
import PageForm from "../components/page-form";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";

// Import dari folder admin root
import { getSidebar } from "../../page.config";

export default function AddPage() {
  const [sidebar, setSidebar] = useState<any>(null);

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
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