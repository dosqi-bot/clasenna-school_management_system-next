"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Loader2 } from "lucide-react";
import PageForm from "../../components/page-form";
import { apiPath, breadcrumb, pageRoute, title } from "../../page.config";
import { getSidebar } from "../../../page.config";

export default function EditPage() {
    const params = useParams();
    const id = params?.slug as string;

    const [sidebar, setSidebar] = useState<any>(null);
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const userRaw = localStorage.getItem("user_data") || "{}";
        const userData = JSON.parse(userRaw);
        setSidebar(getSidebar(apiPath, userData));
    }, []);
    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            try {
                const tokenRaw = localStorage.getItem("user_data");
                const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

                const res = await fetch(`${apiPath}/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const json = await res.json();
                if (json.data) {
                    setData(json.data);
                } else {
                    setData(json); // Berjaga-jaga jika struktur API tidak di dalam objek .data
                }
            } catch (error) {
                console.error("Failed to fetch data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (!sidebar) return null;

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-black">
                <Loader2 className="animate-spin h-8 w-8 text-purple-600" />
            </div>
        );
    }

    return (
        <SidebarProvider>
            <AppSidebar sidebar={sidebar} />
            <PageForm
                id={id}
                defaultValues={data}
                isDetail={false} // Edit Mode (Bisa edit dan save)
                breadcrumb={[
                    ...breadcrumb,
                    { name: `Edit ${title}`, href: pageRoute.edit(id) }
                ]}
            />
        </SidebarProvider>
    );
}