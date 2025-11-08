"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { getSidebar } from "./page.config";
import { useEffect, useState } from "react";

export default function Page() {
  const pathname = usePathname();
  const [sidebar, setSidebar] = useState<any>(null);

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);

    console.log("cek data", userData);
    const sidebarData = getSidebar(pathname, userData);
    setSidebar(sidebarData);
  }, [pathname]);

  // ⛔ Hindari render sebelum sidebar siap
  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <div className="p-5">
        <h1>Dashboard</h1>
      </div>
    </SidebarProvider>
  );
}
