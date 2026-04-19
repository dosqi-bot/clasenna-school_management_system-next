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
// 👇 Tambahkan ExternalLink untuk ikon URL
import { MoreHorizontal, Pencil, Trash2, ExternalLink } from "lucide-react";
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
        if (!confirm("Delete this Learning Resource?")) return;
        try {
            const tokenRaw = localStorage.getItem("user_data");
            const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

            const res = await fetch(`${apiPath}/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) throw new Error("Failed to delete");
            toast.success("Learning Resource deleted successfully");
            window.location.reload();
        } catch (error) {
            toast.error("Error deleting resource");
        }
    };


    const fileUrlColumn: DefaultColumnFormat = {
        key: "file_url",
        title: "File/URL",
        type: "html",
        sortable: false,
        formatter: (value: any) => {

            if (!value) return <span className="text-zinc-500">-</span>;

            return (
                <a
                    href={value}
                    target="_blank"
                    rel="noopener noreferrer"

                    className="inline-flex items-center max-w-[150px] sm:max-w-[250px] lg:max-w-[350px] truncate text-[#c4b5fd] hover:text-white hover:underline"
                    title={value}
                >
                    <span className="truncate">{value}</span>
                    <ExternalLink className="ml-2 h-3 w-3 flex-shrink-0" />
                </a>
            );
        },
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
                    <Button variant="ghost" className="h-8 w-8 p-0 text-white hover:text-purple-400 hover:bg-[#2e1065]">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-[#2e1065] border-[#581c87] text-white">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-[#581c87]" />
                    <DropdownMenuItem
                        onClick={() => router.push(pageRoute.edit(row.id))}
                        className="focus:bg-[#5b21b6] focus:text-white cursor-pointer"
                    >
                        Edit Data
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => handleDelete(row.id)}
                        className="text-red-400 focus:bg-[#5b21b6] focus:text-red-400 cursor-pointer"
                    >
                        Delete Data
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    };

    // 👇 3. GABUNGKAN SEMUA KOLOM 👇
    const finalColumns = [
        // Ambil semua kolom bawaan KECUALI file_url (agar tidak double)
        ...baseColumns.filter((col) => col.key !== "file_url"),
        fileUrlColumn, // Masukkan custom URL kita
        actionColumn,  // Masukkan action Edit/Delete
    ];

    if (!sidebar) return null;

    return (
        <SidebarProvider>
            <AppSidebar sidebar={sidebar} />

            <div className="flex-1 w-full min-w-0 overflow-hidden">
                <DynamicPage
                    title={title}
                    breadcrumb={breadcrumb}
                    filterFields={filterFields}
                    columnFormats={finalColumns}
                    apiPath={apiPath}
                    pageRoute={pageRoute}
                    showAddAction={true}
                    queryWithTenandID={false}
                />
            </div>
        </SidebarProvider>
    );
}