"use client";
import { SidebarProvider } from "@/components/ui/sidebar";
import PageForm from "../components/page-form";
import { AppSidebar } from "@/components/app-sidebar";
import { getSidebar } from "../../page.config";
import { apiPath, breadcrumb, pageRoute, title } from "../page.config";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function DetailFormPage() {
  const [sidebar, setSidebar] = useState<any>(null);
  const params = useParams();
  const router = useRouter();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [dataInput, setDataInput] = useState();

  useEffect(() => {
    const userRaw = localStorage.getItem("user_data") || "{}";
    const userData = JSON.parse(userRaw);
    const token = userData.token || userData.access_token || "";
    const sidebarData = getSidebar(apiPath, userData);
    setSidebar(sidebarData);

    if (slug) {
      fetch(`${apiPath}/${slug}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(json => {
          if (json.data) setDataInput(json.data);
          else setDataInput(json);
        })
        .catch(err => console.error(err));
    }
  }, []);

  if (!sidebar) return null;

  return (
    <SidebarProvider>
      <AppSidebar sidebar={sidebar} />
      <PageForm
        isDetail
        id={slug}
        defaultValues={dataInput}
        breadcrumb={[...breadcrumb, { name: `Detail ${title}`, href: pageRoute.details(slug ?? "") }]}
      />
    </SidebarProvider>
  );
}