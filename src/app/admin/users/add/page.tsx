"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";
import { getSidebar } from "../../page.config";
import { useEffect, useState } from "react"; // 1. Import useEffect & useState

export default function AddFormPage() {
  const [sidebar, setSidebar] = useState<any>(null);
  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    const sidebarData = getSidebar(apiPath, userData); 
    setSidebar(sidebarData);
  }, []);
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