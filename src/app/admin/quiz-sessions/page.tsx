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
import { Eye, MoreHorizontal } from "lucide-react";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export default function Page() {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebar, setSidebar] = useState<any>(null);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(null);
  // --- VIEW DETAILS ACTION ONLY ---
  const viewAction = (id: string) => (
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
        {/* Redirect ke Detail Page (Jika Anda ingin membuat halaman detail jawaban siswa nantinya) */}
        <DropdownMenuItem onClick={() => router.push(pageRoute.details(id))}>
          <Eye className="mr-2 h-4 w-4" /> View Result
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const columnFormats: DefaultColumnFormat[] = [
    ...baseColumns,
    {
      key: "actions",
      title: "Actions",
      type: "html",
      sortable: false,
      textClassName: "text-center",
      formatter: (_value: any, original: any) => viewAction(original.id)
    },
  ];

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    setSidebar(getSidebar(pathname, userData));
    setSelectedInstitutionId(userData.institution.id || null);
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
        showAddAction={false}
        showExportAction={false}
        showImportAction={false}
        queryWithTenandID={false}
      />
    </SidebarProvider>
  );
}