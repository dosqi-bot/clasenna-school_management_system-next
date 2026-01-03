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
  columnFormats as baseColumns, // Rename agar bisa digabung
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
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toast } from "sonner";

export default function Page() {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebar, setSidebar] = useState<any>(null);

  // 1. Setup Sidebar
  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    setSidebar(getSidebar(pathname, userData));
  }, [pathname]);

  // 2. Fungsi Delete Role
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this role?")) return;

    try {
      const tokenRaw = localStorage.getItem("user_data");
      const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

      const res = await fetch(`${apiPath}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete");

      toast.success("Role deleted successfully");
      window.location.reload(); // Reload untuk refresh tabel
    } catch (error) {
      toast.error("Error deleting role");
    }
  };

  // 3. Definisi Kolom Action
  const actionColumn: DefaultColumnFormat = {
    key: "actions",
    title: "Actions",
    type: "html",
    sortable: false,
    textClassName: "text-center",
    formatter: (_value: any, row: any) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />

          {/* Tombol Edit */}
          <DropdownMenuItem onClick={() => router.push(pageRoute.edit(row.id))}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </DropdownMenuItem>

          {/* Tombol Delete */}
          <DropdownMenuItem
            onClick={() => handleDelete(row.id)}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  };

  // Gabungkan kolom config dasar dengan kolom action
  const columnFormatsWithAction = [...baseColumns, actionColumn];

  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <DynamicPage
        title={title}
        breadcrumb={breadcrumb}
        filterFields={filterFields}
        columnFormats={columnFormatsWithAction}
        apiPath={apiPath}
        pageRoute={pageRoute}
        showAddAction={true}
        queryWithTenandID={false}
      />
    </SidebarProvider>
  );
}