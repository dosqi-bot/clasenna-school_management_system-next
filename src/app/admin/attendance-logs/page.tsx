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
// 👇 Ganti icon Trash2 jadi Archive
import { MoreHorizontal, Pencil, Archive } from "lucide-react";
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

  // 👇 FUNGSI ARSIP (Pengganti Delete)
  const handleArchive = async (id: string) => {
    // Konfirmasi yang lebih lembut (Arsip, bukan Hapus)
    if (!confirm("Arsipkan data ini? Data tidak akan dihapus permanen.")) return;

    try {
      const tokenRaw = localStorage.getItem("user_data");
      const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

      // Menggunakan Method PUT untuk Update Status
      const res = await fetch(`${apiPath}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        // 👇 Payload: Sesuaikan dengan kolom di database Backend Anda
        // Jika kolomnya 'is_archived', ganti jadi { is_archived: true }
        // Jika kolomnya 'status', ganti jadi { status: 'archived' }
        body: JSON.stringify({ status: "archived" }),
      });

      if (!res.ok) throw new Error("Gagal mengarsipkan data");

      toast.success("Berhasil diarsipkan");
      window.location.reload();
    } catch (error) {
      toast.error("Gagal melakukan arsip");
      console.error(error);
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
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </DropdownMenuItem>

          {/* 👇 Tombol Arsip (Warna Orange/Kuning, bukan Merah) */}
          <DropdownMenuItem onClick={() => handleArchive(row.id)} className="text-orange-600 focus:text-orange-600">
            <Archive className="mr-2 h-4 w-4" /> Archive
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
        columnFormats={[...baseColumns]}
        apiPath={apiPath}
        pageRoute={pageRoute}
        showAddAction={false}
        queryWithTenandID={false}
      />
    </SidebarProvider>
  );
}