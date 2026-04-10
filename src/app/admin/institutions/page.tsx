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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import { MoreHorizontal, Archive } from "lucide-react";
import { toast } from "sonner";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { hasPermission } from "@/lib/permission/check";

export default function Page() {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebar, setSidebar] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [user, setUser] = useState({});

  // --- FUNGSI ARSIP (PENGGANTI DELETE) ---
  const handleArchive = async () => {
    if (!selectedId) return;
    try {
      const userRaw = localStorage.getItem("user_data") || "{}";
      const userData = JSON.parse(userRaw);
      const token = userData.token || userData.access_token || "";

      // Kirim status 'inactive' via FormData
      const formData = new FormData();
      formData.append("status", "inactive");

      const res = await fetch(`${apiPath}/${selectedId}`, {
        method: "PUT", // Gunakan PUT untuk Edit
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData,
      });

      let json;
      try {
        json = await res.json();
      } catch (e) {
        json = {};
      }

      if (!res.ok) {
        throw new Error(json.message || json.error || `Gagal mengarsipkan (Status: ${res.status})`);
      }

      toast.success("Data berhasil diarsipkan (Inactive)");
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      toast.error("Gagal mengarsipkan!", { description: err.message });
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  const viewAction = (id: string) => {
    const modelName = apiPath.split("/").pop();

    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />

            {hasPermission(`${modelName}:get-by-id`) && (
              <DropdownMenuItem
                onClick={() => router.push(pageRoute.details(id))}
              >
                View Data
              </DropdownMenuItem>
            )}
            {hasPermission(`${modelName}:update`) && (
              <DropdownMenuItem onClick={() => router.push(pageRoute.edit(id))}>
                Edit Data
              </DropdownMenuItem>
            )}

            {/* --- TOMBOL ARSIP --- */}
            {hasPermission(`${modelName}:delete`) && (
              <DropdownMenuItem
                onClick={() => {
                  setSelectedId(id);
                  setShowConfirm(true);
                }}

                className="text-red-600 focus:text-red-600">
                Delete Data
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Arsipkan Data Ini?</AlertDialogTitle>
              <AlertDialogDescription className="mt-4">
                Data ini tidak akan dihapus permanen, tetapi statusnya akan diubah
                menjadi <strong>Inactive</strong>.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={handleArchive} className="bg-orange-600 hover:bg-orange-700">
                Ya, Arsipkan
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  };

  const columnFormats: DefaultColumnFormat[] = [
    ...baseColumns,
    {
      key: "actions",
      title: "Actions",
      type: "html",
      sortable: false,
      textClassName: "text-center",
      formatter: (_value: any, original: any) => viewAction(original.id),
    },
  ];

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);

    const sidebarData = getSidebar(pathname, userData);
    setUser(userData);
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
        columnFormats={columnFormats}
        apiPath={apiPath}
        pageRoute={pageRoute}
        showAddAction={true}
        showExportAction={false}
        showImportAction={false}
        queryWithTenandID={false}
      />
    </SidebarProvider>
  );

}