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
import { hasPermission } from "@/lib/permission/check";

export default function Page() {
    const pathname = usePathname();
    const router = useRouter();

    const [sidebar, setSidebar] = useState<any>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isTenant, setIsTenant] = useState(false);

    const handleDelete = async () => {
        try {
            const tokenRaw = localStorage.getItem("user_data");
            const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

            const res = await fetch(`${apiPath}/${selectedId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) throw new Error("Failed to delete");
            toast.success("Learning resource deleted successfully");
            window.location.reload();
        } catch (error) {
            toast.error("Error deleting learning resource");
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
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />

                        {hasPermission(`${modelName}:get-by-id`) && (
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
                showAddAction={true}
                showExportAction={true}
                showImportAction={true}
                slugTenantID="lg.institution_id"
                queryWithTenandID={isTenant}
                exportConfig={exportConfig}
            />
        </SidebarProvider>
    );
}