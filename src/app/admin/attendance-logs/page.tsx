"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DynamicPage } from "@/components/dynamic-page";
import { getSidebar } from "../page.config";
import {
  apiPath,
  pageRoute,
  columnFormats as baseColumns,
  breadcrumb,
  title,
  filterFields,
} from "./page.config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { hasPermission } from "@/lib/permission/check";

export default function Page() {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebar, setSidebar] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleDelete = async () => {
    try {
      const tokenRaw = localStorage.getItem("user_data");
      const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

      const res = await fetch(`${apiPath}/${selectedId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Attendance log deleted successfully");
      window.location.reload();
    } catch (error) {
      toast.error("Error deleting attendance log");
    }
  };

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    const sidebarData = getSidebar(pathname, userData);
    setSidebar(sidebarData);
  }, [pathname]);

  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <DynamicPage
        title={title}
        breadcrumb={breadcrumb}
        filterFields={filterFields}
        columnFormats={baseColumns}
        apiPath={apiPath}
        pageRoute={pageRoute}
        showAddAction={false}
        showExportAction={true}
        showImportAction={false}
        queryWithTenandID={false}
      />
    </SidebarProvider>
  );
}