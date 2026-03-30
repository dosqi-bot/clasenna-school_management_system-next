"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getSidebar } from "../../page.config";
import PageForm from "../components/page-form";
import { pageRoute, title } from "../page.config";

export default function AddPage() {
    const pathname = usePathname();
    const [sidebar, setSidebar] = useState<any>(null);


    useEffect(() => {
        const userRaw = localStorage.getItem("user_data") || "{}";
        const userData = JSON.parse(userRaw);
        setSidebar(getSidebar(pathname, userData));
    }, [pathname]);

    const breadcrumb = [
        { name: "Dashboard", href: "/admin" },
        { name: title, href: pageRoute.list },
        { name: "Create", href: pageRoute.add },
    ];


    if (!sidebar) return null;

    return (

        <SidebarProvider>
            <AppSidebar sidebar={sidebar} />
            <PageForm breadcrumb={breadcrumb} redirect={pageRoute.list} />
        </SidebarProvider>
    );
}