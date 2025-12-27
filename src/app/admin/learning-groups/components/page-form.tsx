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
import { pageRoute, title, apiPath } from "../page.config";
import AsyncSelect from "react-select/async";

// --- CUSTOM STYLES SELECT ---
const customStyles = {
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isDisabled ? "#f4f4f5" : "white",
    borderColor: "#e4e4e7",
    boxShadow: "none",
    "&:hover": { borderColor: "#e4e4e7" },
    ring: state.isFocused ? "2px solid #000" : "none",
    borderRadius: "0.5rem",
    minHeight: "2.5rem",
    fontSize: "0.875rem",
    paddingLeft: "0.2rem",
    paddingRight: "0.2rem",
  }),
  menu: (base: any) => ({ ...base, zIndex: 9999 }),
  placeholder: (base: any) => ({ ...base, color: "#71717a" }),
  singleValue: (base: any) => ({ ...base, color: "#09090b" }),
};

// --- SCHEMA ---
const formSchema = z.object({
  institution_id: z.string().min(1, "Institution is required"),
  name: z.string().min(2, "Name must be at least 2 chars").max(100),
  code: z.string().min(1, "Code is required"),
  type: z.string().min(1, "Type is required"),
  level: z.coerce.number().min(0, "Level must be a number"),
  department: z.string().optional(),
  major: z.string().optional(),
  academic_year: z.string().optional(),
  is_active: z.boolean().optional(),
});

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
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);

  const getSafeToken = () => {
    if (typeof window === "undefined") return "";
    try {
      const raw = localStorage.getItem("user_data");
      if (!raw) return "";
      const data = JSON.parse(raw);
      return data.token || data.access_token || "";
    } catch (e) {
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

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      institution_id: "",
      name: "",
      code: "",
      type: "school-class",
      level: 1,
      department: "",
      major: "",
      academic_year: "",
      is_active: true,
    },
    mode: "onChange",
  });

  // Load Institution Options
  const loadInstitutions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`/api/institutions`, window.location.origin);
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

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const token = getSafeToken();
      if (!token) throw new Error("Sesi habis. Silakan login ulang.");

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;

      // 🛠️ PERSIAPAN PAYLOAD
      // Kita bersihkan string kosong "" menjadi null atau undefined jika backend menolak string kosong
      const payload = {
        ...data,
        level: Number(data.level), // Pastikan Integer
        is_active: Boolean(data.is_active), // Pastikan Boolean
        // Opsional: Jika backend error karena string kosong, coba teknik ini (uncomment jika perlu)
        // department: data.department || undefined,
        // major: data.major || undefined,
        // academic_year: data.academic_year || undefined,
      };

      console.log("🚀 SENDING PAYLOAD:", payload); // [1] Cek data yang dikirim

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      console.log("📥 SERVER RESPONSE:", json); // [2] Cek balasan error dari server

      if (!res.ok) {
        // 🔍 DETEKSI ERROR VALIDASI
        if (json.errors && typeof json.errors === 'object') {
          Object.keys(json.errors).forEach((fieldKey) => {
            const errorMsg = Array.isArray(json.errors[fieldKey])
              ? json.errors[fieldKey][0]
              : json.errors[fieldKey];

            // Set error merah di input form
            form.setError(fieldKey as any, { type: "server", message: errorMsg });
          });
          throw new Error("Silakan periksa inputan yang berwarna merah.");
        }

        // Error Generic
        const errorMessage = json.message || json.error || `Gagal menyimpan (Status ${res.status})`;
        throw new Error(errorMessage);
      }

      toast.success(json.message || "Learning Group berhasil disimpan!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal Menyimpan", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (defaultValues) {
      // Handle Institution Selection
      let instId = "";
      let instLabel = "";

      if (defaultValues.institution) {
        instId = defaultValues.institution.id;
        instLabel = defaultValues.institution.name;
      } else if (defaultValues.institution_id) {
        instId = typeof defaultValues.institution_id === 'object'
          ? defaultValues.institution_id.id
          : defaultValues.institution_id;
        instLabel = instId;
      }

      form.reset({
        institution_id: instId,
        name: defaultValues.name || "",
        code: defaultValues.code || "",
        type: defaultValues.type || "school-class",
        level: defaultValues.level || 1,
        department: defaultValues.department || "",
        major: defaultValues.major || "",
        academic_year: defaultValues.academic_year || "",
        is_active: defaultValues.is_active ?? true,
      });

      if (instId) {
        setSelectedInstitution({ label: instLabel, value: instId });
      }
    }
  }, [defaultValues, form]);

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
              {isDetail ? "" : `Atur data kelompok belajar.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              {/* Institution (Searchable) */}
              <FormField
                control={form.control}
                name="institution_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institution</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customStyles}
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

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input disabled={isDetail} placeholder="e.g. Kelas 10 A" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Code</FormLabel>
                      <FormControl>
                        <Input disabled={isDetail} placeholder="e.g. K10A" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <FormControl>
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={isDetail}
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <option value="school-class">School Class</option>
                          <option value="university-class">University Class</option>
                          <option value="club">Club</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Level</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isDetail}
                          {...field}
                          value={field.value as number ?? ""}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="major"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Major</FormLabel>
                      <FormControl>
                        <Input disabled={isDetail} placeholder="e.g. Science / IPA" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Input disabled={isDetail} placeholder="e.g. Engineering" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="academic_year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Academic Year</FormLabel>
                      <FormControl>
                        <Input disabled={isDetail} placeholder="e.g. 2024/2025" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 mt-8">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Active Status</FormLabel>
                      </div>
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          disabled={isDetail}
                          onChange={(e) => field.onChange(e.target.checked)}
                          className="h-5 w-5"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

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