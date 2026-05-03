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
  exportConfig,
} from "./page.config";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export default function Page() {
  const pathname = usePathname();
  const [sidebar, setSidebar] = useState<any>(null);
  const [isTenant, setIsTenant] = useState(false);

  const instutionColumn: DefaultColumnFormat = {
    key: "institution_name",
    title: "Institution",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left text-xs",
    formatter: (_val: any, row: any) => row.institution_name || "-",
  };

  const columnFormats: DefaultColumnFormat[] = [
    ...(isTenant ? [] : [instutionColumn]),
    ...baseColumns,
  ];

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    const sidebarData = getSidebar(pathname, userData);
    setIsTenant(!!userData.institution?.id);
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
        showAddAction={false}
        showExportAction={true}
        showImportAction={false}
        slugTenantID="lg.institution_id"
        queryWithTenandID={isTenant}
        exportConfig={exportConfig}
      />
    </SidebarProvider>
  );
}