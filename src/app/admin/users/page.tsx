"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DynamicPage } from "@/components/dynamic-page";
import { getSidebar } from "../page.config";
import {
  apiPath, // "/api/users"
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
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { hasPermission } from "@/lib/permission/check";

// 1. IMPORT KOMPONEN FILTER
import { InstitutionFilter } from "@/components/institution-filter";

export default function Page() {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebar, setSidebar] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [user, setUser] = useState({});

  // 2. STATE PILIHAN SUPER ADMIN
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(null);

  // --- LOGIKA DELETE (DIPULIHKAN) ---
  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      const userRaw = localStorage.getItem("user_data") || "{}";
      const userData = JSON.parse(userRaw);
      const token = userData.token || userData.access_token || "";

      const res = await fetch(`${apiPath}/${selectedId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
      });

      if (res.status === 401) {
        throw new Error("Sesi habis. Coba login ulang.");
      }
      if (!res.ok) throw new Error("Failed to delete");

      const json = await res.json();
      toast.success(json.message || "Berhasil dihapus");
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      toast.error("Gagal menghapus", { description: err.message });
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  // --- LOGIKA VIEW ACTION (DIPULIHKAN & WAJIB RETURN JSX) ---
  const viewAction = (id: string) => {
    const modelName = apiPath.split("/").pop();

    // 👇 PENTING: Fungsi ini HARUS return JSX (...)
    return (
      <>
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

            {hasPermission(`${modelName}:get-all`) && (
              <DropdownMenuItem onClick={() => router.push(pageRoute.details(id))}>
                View Data
              </DropdownMenuItem>
            )}
            {hasPermission(`${modelName}:update`) && (
              <DropdownMenuItem onClick={() => router.push(pageRoute.edit(id))}>
                Edit Data
              </DropdownMenuItem>
            )}
            {hasPermission(`${modelName}:delete`) && (
              <DropdownMenuItem
                onClick={() => {
                  setSelectedId(id);
                  setShowConfirm(true);
                }}
                className="text-red-600 focus:text-red-600"
              >
                Delete Data
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                Delete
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
      // 👇 KARENA viewAction() MENGEMBALIKAN JSX, TYPESCRIPT AKAN HAPPY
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

  // 3. LOGIKA API PATH DINAMIS
  const dynamicApiPath = selectedInstitutionId
    ? `${apiPath}?institution_id=${selectedInstitutionId}`
    : apiPath;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />

      {/* 4. WRAPPER FILTER */}
      <div className="flex flex-col w-full">
        <div className="px-8 pt-6 pb-0 flex justify-end">
          <InstitutionFilter onSelect={(id) => setSelectedInstitutionId(id)} />
        </div>

        <DynamicPage
          title={title}
          breadcrumb={breadcrumb}
          filterFields={filterFields}
          columnFormats={columnFormats}

          // 5. API PATH
          apiPath={dynamicApiPath}

          pageRoute={pageRoute}
          showAddAction={true}
          showExportAction={false}
          showImportAction={false}
          queryWithTenandID={false}
        />
      </div>
    </SidebarProvider>
  );
}