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
import { pageRoute, title } from "../page.config";
import AsyncSelect from "react-select/async";
import { SingleValue } from "react-select";

const API_BASE_URL = "/api";


const getSafeToken = () => {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem("user_data");
    if (!raw) return "";
    const data = JSON.parse(raw);

    return data.token || data.access_token || data.data?.token || "";
  } catch (e) {
    console.error("Gagal baca token:", e);
    return "";
  }
};

const getInstitutionId = () => {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem("user_data");
    if (!raw) return "";
    const data = JSON.parse(raw);

    return data.institution?.id || data.user?.institution?.id || "";
  } catch (e) {
    return "";
  }
};
// -------------------------------------------------------

const getFormSchema = (isEdit: boolean) =>
  z
    .object({
      name: z.string().min(1, "Name is required"),
      email: z.string().email("Invalid email"),
      context_type: z.string().min(1, "Context type is required"),
      context_code: z
        .string()
        .min(1, "Context code is required, example: NIK, NISN, NUPTK"),
      position: z.string().optional(),
      password: isEdit
        ? z.string().optional()
        : z.string().min(6, "Password must be at least 6 characters"),
      repassword: isEdit
        ? z.string().optional()
        : z.string().min(6, "Confirm Password must be at least 6 characters"),
      role: z.string().optional(),
      status: z.string().optional(),
      file: z.any().optional(),
    })
    .refine(
      (data) =>
        isEdit
          ? !data.password || data.password === data.repassword
          : data.password === data.repassword,
      {
        message: "Passwords do not match",
        path: ["repassword"],
      }
    );

export interface Props {
  id?: string;
  defaultValues?: any;
  redirect?: string;
  isDetail?: boolean;
  breadcrumb?: PageBreadcrumb[];
}

export default function PageForm({
  id,
  defaultValues,
  redirect,
  isDetail,
  breadcrumb,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [roleOptions, setRoleOptions] = useState([]);
  const [previewAvatar, setPreviewAvatar] = useState("");



  const schema = getFormSchema(!!id);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      context_type: "",
      context_code: "",
      position: "",
      password: "",
      repassword: "",
      role: "",
      status: "active",
      file: undefined,
    },
    mode: "onChange",
  });

  const fetchRoles = async () => {
    // Gunakan getSafeToken agar aman
    const token = getSafeToken();
    if (!token) return;

    try {
      const url = new URL(`${API_BASE_URL}/roles`, window.location.origin);

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Gagal mengambil data role");

      const responseJson = await res.json();

      let rolesArray: any[] = [];
      if (Array.isArray(responseJson)) {
        rolesArray = responseJson;
      } else if (responseJson.data && Array.isArray(responseJson.data)) {
        rolesArray = responseJson.data;
      } else if (
        responseJson.data?.data &&
        Array.isArray(responseJson.data.data)
      ) {
        rolesArray = responseJson.data.data;
      } else if (
        responseJson.data?.results &&
        Array.isArray(responseJson.data.results)
      ) {
        rolesArray = responseJson.data.results;
      }

      const options: any = rolesArray.map((role: any) => ({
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
      const token = getSafeToken();
      if (!token) {
        throw new Error("Sesi habis. Silakan login ulang.");
      }


      const { repassword, role, ...cleanData } = data;

      const url = id ? `/api/users/${id}` : `/api/users`;

      const institutionId = getInstitutionId();

      const formData = new FormData();

      Object.entries(cleanData).forEach(([key, value]) => {

        if (key === "password" && (value === "" || value === undefined)) {
          return;
        }

        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });

      if (data.file) formData.append("file", data.file);
      if (institutionId) formData.append("institution_id", institutionId);
      formData.append("role_id", role ?? "");

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || json.error || `Gagal menyimpan data (Error ${res.status})`);
      }

      toast.success(json.message || "Berhasil disimpan!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal Menyimpan", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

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
      setPreviewAvatar(defaultValues.avatar_ur ?? "");
      form.reset({
        name: defaultValues.name || "",
        email: defaultValues.email || "",
        context_type: defaultValues.context_type || "",
        context_code: defaultValues.context_code || "",
        status: defaultValues.status || "active",
        position: defaultValues.position || "",
        password: "",
        repassword: "",
        role: roleId,
        file: undefined,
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
                        <BreadcrumbLink href={item.href}>
                          {item.name}
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      {index + 1 !== breadcrumb.length && (
                        <BreadcrumbSeparator className="hidden md:block ml-1" />
                      )}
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
              {id
                ? isDetail
                  ? `Detail ${title}`
                  : `Edit ${title}`
                : `Create ${title}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isDetail
                ? ""
                : `Complete the ${title.toLowerCase()} data below.`}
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
                      <Input
                        disabled={isDetail}
                        placeholder="Enter nama"
                        {...field}
                      />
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
                      <Input
                        type="email"
                        disabled={isDetail || !!id}
                        placeholder="Enter email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="context_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Context Type (Identity Entity)</FormLabel>
                    <FormControl>
                      <select
                        className="border rounded-md px-3 py-2 w-full"
                        disabled={isDetail}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <option value="teacher">Teacher</option>
                        <option value="student">Student</option>
                        <option value="admin">Admin</option>
                        <option value="staff">Staff</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="context_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Context Code (Type of Identity: NIK, NISN, NUPTK)
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={isDetail}
                        placeholder="Enter context code"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Position</FormLabel>
                    <FormControl>
                      <Input
                        disabled={isDetail}
                        placeholder="Enter position"
                        {...field}
                      />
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
                        value={
                          roleOptions.find(
                            (op: any) => op.value === field.value
                          ) || null
                        }
                        onChange={(
                          option: SingleValue<{ label: string; value: string }>
                        ) => field.onChange(option?.value)}
                        placeholder="Pilih Role"
                        isClearable
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <select
                        className="border rounded-md px-3 py-2 w-full"
                        disabled={isDetail}
                        value={field.value || "active"}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="graduated">Graduated</option>
                      </select>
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
                        <FormLabel>
                          Password {id && "(Leave blank to keep current)"}
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Enter password"
                            {...field}
                          />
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
                          <Input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Repeat your password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="file"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Avatar (optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              field.onChange(file);
                              if (file) {
                                setPreviewAvatar(URL.createObjectURL(file));
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {previewAvatar && (
                    <img
                      src={previewAvatar}
                      className="h-80 w-80 rounded-md object-cover border mb-2"
                    />
                  )}
                </>
              )}

              <div className="flex justify-end gap-3 mt-10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(redirect ?? pageRoute.list)}
                >
                  Back
                </Button>
                <Button type="submit" disabled={loading} hidden={isDetail}>
                  {loading ? (
                    <>
                      <Loader2Icon className="animate-spin mr-2 h-4 w-4" />{" "}
                      Loading...
                    </>
                  ) : id ? (
                    "Edit"
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}