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
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toast } from "sonner";

export default function Page() {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebar, setSidebar] = useState<any>(null);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(null);

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    setSidebar(getSidebar(pathname, userData));
    setSelectedInstitutionId(userData.institution.id || null);
  }, [pathname]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this barcode?")) return;
    try {
      const tokenRaw = localStorage.getItem("user_data");
      const token = tokenRaw ? JSON.parse(tokenRaw).token : "";
      const res = await fetch(`${apiPath}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Barcode deleted");
      window.location.reload();
    } catch (error) {
      toast.error("Error deleting");
    }
  };

  const actionColumn: DefaultColumnFormat = {
    key: "actions",
    title: "Actions",
    type: "html",
    sortable: false,
    textClassName: "text-center",
    formatter: (_value: any, row: any) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push(pageRoute.edit(row.id))}>
            Edit Data
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleDelete(row.id)} className="text-red-600">
            Delete Data
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  };

  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <DynamicPage
        title={title}
        breadcrumb={breadcrumb}
        filterFields={filterFields}
        columnFormats={[...baseColumns, actionColumn]}
        apiPath={apiPath}
        pageRoute={pageRoute}
        showAddAction={true}
        queryWithTenandID={false}
      />
    </SidebarProvider>
  );
}