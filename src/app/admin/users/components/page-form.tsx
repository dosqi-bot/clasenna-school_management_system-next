"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { apiPath, pageRoute, title } from "../page.config";
import AsyncSelect from "react-select/async";
import { SingleValue } from "react-select";
import Cookies from "js-cookie";

const API_BASE_URL = "/api";

const getFormSchema = (isEdit: boolean) =>
  z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email"),
    password: isEdit
      ? z.string().optional()
      : z.string().min(6, "Password must be at least 6 characters"),
    repassword: isEdit
      ? z.string().optional()
      : z.string().min(6, "Confirm Password must be at least 6 characters"),
    role: z.string().optional(),
  }).refine((data) => isEdit ? !data.password || data.password === data.repassword : data.password === data.repassword, {
    message: "Passwords do not match",
    path: ["repassword"],
  });

export interface Props {
  id?: string;
  defaultValues?: any;
  redirect?: string;
  isDetail?: boolean;
  breadcrumb?: PageBreadcrumb[];
}

export default function PageForm({ id, defaultValues, redirect, isDetail, breadcrumb }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);


  const token = Cookies.get("token");

  const [roleOptions, setRoleOptions] = useState<{ label: string; value: string }[]>([]);

  const schema = getFormSchema(!!id);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", repassword: "", role: "" },
    mode: "onChange",
  });

  // --- 1. FETCH ROLES & AUTO-DETECT TENANT ---
  const fetchRoles = async () => {
    try {
      const url = new URL(`${API_BASE_URL}/roles`, window.location.origin);
      // Kita tidak kirim filter tenantID di sini agar fetch role berhasil dulu

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
      });

      if (!res.ok) throw new Error("Gagal mengambil data role");

      const responseJson = await res.json();

      let rolesArray: any[] = [];
      if (Array.isArray(responseJson)) {
        rolesArray = responseJson;
      } else if (responseJson.data && Array.isArray(responseJson.data)) {
        rolesArray = responseJson.data;
      } else if (responseJson.data?.data && Array.isArray(responseJson.data.data)) {
        rolesArray = responseJson.data.data;
      } else if (responseJson.data?.results && Array.isArray(responseJson.data.results)) {
        rolesArray = responseJson.data.results;
      }


      if (rolesArray.length > 0) {

        const sampleRole = rolesArray[0];
        console.log("Sample Role Data:", sampleRole);


        const detectedTenantID = sampleRole.tenant_id || sampleRole.tenant?.id || sampleRole.school_id || sampleRole.institution_id;

        if (detectedTenantID) {
          console.log("✅ Auto-Detected Tenant ID:", detectedTenantID);
          Cookies.set("tenant", detectedTenantID);
        }
      }
      // -----------------------------------------------

      const options = rolesArray.map((role: any) => ({
        label: role.name,
        value: role.id,
      }));

      setRoleOptions(options);
    } catch (err: any) {
      console.error("Fetch role error:", err);
    }
  };

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    try {
      const { repassword, role, ...cleanData } = data;
      const endpoint = id ? `/users/${id}` : `/users`;
      const url = `${API_BASE_URL}${endpoint}`;

      const institutionId = JSON.parse(localStorage.getItem('user_data') ?? '').institution.id ?? '';

      console.log("Sending Data:", { ...cleanData, role_id: role });

      const formData = new FormData();
      Object.entries(cleanData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });
      formData.append("institution_id", institutionId);
      formData.append("role_id", role ?? '');

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: formData,
        headers: {
          "Authorization": `Bearer ${token}`
        },
      });

      if (!res.ok) {
        const errorRes = await res.json().catch(() => ({}));
        throw new Error(errorRes.message || "Gagal menyimpan data");
      }

      const { message } = await res.json();
      toast.success(message || "Berhasil");
      router.replace(redirect ?? pageRoute.list);
      router.refresh();
    } catch (err: any) {
      toast.error("Gagal!", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  // const onSubmit = async (data: z.infer<typeof schema>) => {
  //   setLoading(true);
  //   try {
  //     const userData: any = localStorage.getItem("user_data");
  //     const userJson = JSON.parse(userData);
  //     const { repassword, role, ...cleanData } = data;

  //     const token = userJson.token;

  //     const formData = new FormData();
  //     formData.append("context_code", "Test");
  //     formData.append("context_type", "teacher");
  //     formData.append("email", cleanData.email);
  //     formData.append("institution_id", userJson.institution.id);
  //     formData.append("name", cleanData.name);
  //     formData.append("password", cleanData.password ?? '');
  //     formData.append("role_id", role ?? '');
  //     formData.append("status", 'active');

  //     await fetch("http://localhost:4000/api/users", {
  //       method: "POST",
  //       headers: {
  //         "Authorization": token // <= sama seperti Swagger
  //       },
  //       body: formData,
  //     });

  //     // if (!res.ok) throw new Error(`Failed to save ${title.toLowerCase()}`);

  //     // const { message } = await res.json();
  //     // toast.success(message);
  //     // router.replace(redirect ?? apiPath);
  //   } catch (err: any) {
  //     const method = id ? "Edit" : "Create";
  //     toast.error(`${method} unsuccessful!`, { description: err.message });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const customStylesAsynSelect = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: isDetail ? "#f4f4f5" : "white",
      borderColor: state.isFocused ? "#d4d4d8" : "#e4e4e7",
      boxShadow: state.isFocused ? "0 0 0 2px rgba(59,130,246,0.5)" : "none",
      borderRadius: "0.5rem",
      minHeight: "2.5rem",
      fontSize: "0.875rem",
      paddingLeft: "0.2rem",
      paddingRight: "0.75rem",
    }),
    menu: (base: any) => ({ ...base, zIndex: 9999 }),
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    if (defaultValues && roleOptions.length > 0) {
      const roleId = defaultValues.role_id || defaultValues.role?.id || "";
      form.reset({
        name: defaultValues.name || "",
        email: defaultValues.email || "",
        password: "",
        repassword: "",
        role: roleId,
      });
    }
  }, [defaultValues, roleOptions, form]);

  return (
    <SidebarInset>
      <header className="flex h-16 items-center gap-2">
        <div className="flex items-center gap-2 px-4 overflow-hidden">
          <SidebarTrigger className="-ml-1" />
          {breadcrumb && (
            <>
              <Separator orientation="vertical" className="mr-1 h-4" />
              <Breadcrumb className="whitespace-nowrap overflow-hidden text-ellipsis">
                <BreadcrumbList>
                  {breadcrumb.map((item, index) => (
                    <div key={index} className="flex items-center">
                      <BreadcrumbItem className="hidden md:block">
                        <BreadcrumbLink href={item.href}>{item.name}</BreadcrumbLink>
                      </BreadcrumbItem>
                      {index + 1 !== breadcrumb.length && <BreadcrumbSeparator className="hidden md:block ml-1" />}
                    </div>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            </>
          )}
        </div>
      </header>

      <main className="w-full px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {id ? (isDetail ? `Detail ${title}` : `Edit ${title}`) : `Create ${title}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isDetail ? "" : `Complete the ${title.toLowerCase()} data below.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama</FormLabel>
                    <FormControl>
                      <Input disabled={isDetail} placeholder="Enter nama" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" disabled={isDetail || !!id} placeholder="Enter email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customStylesAsynSelect}
                        isDisabled={isDetail}
                        defaultOptions={roleOptions}
                        value={roleOptions.find((op) => op.value === field.value) || null}
                        onChange={(option: SingleValue<{ label: string; value: string }>) => field.onChange(option?.value)}
                        placeholder="Pilih Role"
                        isClearable
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!isDetail && (
                <>
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password {id && "(Leave blank to keep current)"}</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Enter password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="repassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Repeat your password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <div className="flex justify-end gap-3 mt-10">
                <Button type="button" variant="outline" onClick={() => router.push(redirect ?? pageRoute.list)}>Back</Button>
                <Button type="submit" disabled={loading} hidden={isDetail}>
                  {loading ? <><Loader2Icon className="animate-spin mr-2 h-4 w-4" /> Loading...</> : id ? "Edit" : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}