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

// --- HELPERS ---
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

const parseResponseData = (json: any): any[] => {
  if (!json) return [];
  if (Array.isArray(json)) return json;
  if (json.data && Array.isArray(json.data)) return json.data;
  if (json.data?.data && Array.isArray(json.data.data)) return json.data.data;
  if (json.results && Array.isArray(json.results)) return json.results;
  return [];
};

// --- SCHEMA ---
const getFormSchema = (isEdit: boolean) =>
  z
    .object({
      // 1. TAMBAHKAN VALIDASI INSTITUTION ID
      institution_id: z.string().min(1, "Institution is required"),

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

// --- CUSTOM STYLES (DARK PURPLE) ---
const customStylesAsynSelect = {
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isDisabled ? "#18181b" : "#2e1065",
    borderColor: state.isFocused ? "#a855f7" : "#581c87",
    color: "white",
    borderRadius: "0.5rem",
    minHeight: "2.5rem",
    fontSize: "0.875rem",
    boxShadow: "none",
    "&:hover": { borderColor: "#a855f7" },
  }),
  menu: (base: any) => ({
    ...base,
    backgroundColor: "#2e1065",
    border: "1px solid #581c87",
    zIndex: 9999,
  }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isFocused ? "#5b21b6" : "#2e1065",
    color: "white",
    cursor: "pointer",
    "&:active": { backgroundColor: "#7c3aed" },
  }),
  singleValue: (base: any) => ({ ...base, color: "white" }),
  input: (base: any) => ({ ...base, color: "white" }),
  placeholder: (base: any) => ({ ...base, color: "#c4b5fd" }),
};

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

  // 2. STATE UNTUK LABEL INSTITUTION (Agar muncul saat Edit)
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);

  const schema = getFormSchema(!!id);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      institution_id: "", // Default kosong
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

  // --- 3. FUNGSI LOAD INSTITUTIONS ---
  const loadInstitutions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`${API_BASE_URL}/institutions`, window.location.origin);
      url.searchParams.append("limit", "10");
      url.searchParams.append("status", "active");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      const list = parseResponseData(json);

      return list.map((item: any) => ({
        label: item.name,
        value: item.id,
      }));
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  // --- FUNGSI LOAD ROLES ---
  const fetchRoles = async () => {
    const token = getSafeToken();
    if (!token) return;
    try {
      const url = new URL(`${API_BASE_URL}/roles`, window.location.origin);
      const res = await fetch(url.toString(), {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Gagal mengambil data role");
      const json = await res.json();
      const rolesArray = parseResponseData(json);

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
      if (!token) throw new Error("Sesi habis. Silakan login ulang.");

      const { repassword, role, ...cleanData } = data;
      const url = id ? `/api/users/${id}` : `/api/users`;

      const formData = new FormData();

      // Append semua data text
      Object.entries(cleanData).forEach(([key, value]) => {
        if (key === "password" && (value === "" || value === undefined)) return;
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });

      // 4. PASTIKAN INSTITUTION ID MASUK KE FORMDATA
      if (data.institution_id) {
        // Hapus dulu kalau ada duplikat (opsional, untuk safety)
        formData.delete('institution_id');
        formData.append('institution_id', data.institution_id);
      }

      if (data.file) formData.append("file", data.file);
      formData.append("role_id", role ?? "");

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: formData,
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || json.error || `Error ${res.status}`);

      toast.success(json.message || "Berhasil disimpan!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal Menyimpan", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // --- 5. PREFILL DATA SAAT EDIT ---
  useEffect(() => {
    if (defaultValues) {
      const roleId = defaultValues.role_id || defaultValues.role?.id || "";
      setPreviewAvatar(defaultValues.avatar_url ?? "");

      // Logic Extract Institution ID & Label
      let instId = "";
      let instLabel = "";
      if (defaultValues.institution) {
        instId = defaultValues.institution.id;
        instLabel = defaultValues.institution.name;
      } else if (defaultValues.institution_id) {
        instId = typeof defaultValues.institution_id === 'object'
          ? defaultValues.institution_id.id
          : defaultValues.institution_id;
        instLabel = instId; // Fallback jika nama tidak ada
      }

      // Update Form
      form.reset({
        institution_id: instId, // Set Institution ID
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

      // Update State Label Select
      if (instId) {
        setSelectedInstitution({ label: instLabel, value: instId });
      }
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
              {id ? (isDetail ? `Detail ${title}` : `Edit ${title}`) : `Create ${title}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isDetail ? "" : `Complete the ${title.toLowerCase()} data below.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              {/* --- 6. INPUT INSTITUTION (ASYNC SELECT) --- */}
              <FormField
                control={form.control}
                name="institution_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institution</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customStylesAsynSelect}
                        isDisabled={isDetail}
                        cacheOptions
                        defaultOptions
                        loadOptions={loadInstitutions}
                        value={selectedInstitution}
                        onChange={(option: any) => {
                          field.onChange(option?.value || "");
                          setSelectedInstitution(option);
                        }}
                        placeholder="Search Institution..."
                        isClearable
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="context_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Context Type (Identity)</FormLabel>
                      <FormControl>
                        <select
                          className="border rounded-md px-3 py-2 w-full"
                          disabled={isDetail}
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <option value="">Select Type</option>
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
                      <FormLabel>Identity Code (NIK/NISN)</FormLabel>
                      <FormControl>
                        <Input disabled={isDetail} placeholder="Enter code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Position</FormLabel>
                    <FormControl>
                      <Input disabled={isDetail} placeholder="Enter position" {...field} />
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
                          roleOptions.find((op: any) => op.value === field.value) || null
                        }
                        onChange={(option: SingleValue<{ label: string; value: string }>) =>
                          field.onChange(option?.value)
                        }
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
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password {id && "(Optional)"}</FormLabel>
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
                              placeholder="Repeat password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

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
                      className="h-40 w-40 rounded-md object-cover border mb-2"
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
                      <Loader2Icon className="animate-spin mr-2 h-4 w-4" /> Loading...
                    </>
                  ) : id ? "Edit" : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}