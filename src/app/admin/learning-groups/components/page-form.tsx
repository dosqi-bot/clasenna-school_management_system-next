"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react";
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

// --- CUSTOM STYLES SELECT (DARK PURPLE THEME) ---
const customStyles = {
  // 1. KOTAK INPUT UTAMA
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isDisabled ? "#18181b" : "#2e1065", // Background Ungu Gelap
    borderColor: state.isFocused ? "#a855f7" : "#581c87", // Border Ungu Neon saat fokus
    color: "white",
    borderRadius: "0.5rem",
    minHeight: "2.5rem",
    fontSize: "0.875rem",
    boxShadow: "none",
    "&:hover": {
      borderColor: "#a855f7",
    },
  }),
  // 2. MENU DROPDOWN
  menu: (base: any) => ({
    ...base,
    backgroundColor: "#2e1065", // Background Menu Ungu Gelap
    border: "1px solid #581c87",
    zIndex: 9999,
  }),
  // 3. ITEM PILIHAN
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isFocused ? "#5b21b6" : "#2e1065", // Hover jadi Ungu Sedang
    color: "white",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#7c3aed",
    },
  }),
  // 4. TEKS TERPILIH
  singleValue: (base: any) => ({
    ...base,
    color: "white",
  }),
  // 5. INPUT TEXT
  input: (base: any) => ({
    ...base,
    color: "white",
  }),
  // 6. PLACEHOLDER
  placeholder: (base: any) => ({
    ...base,
    color: "#c4b5fd", // Ungu muda pudar
  }),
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

      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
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
      const payload = {
        ...data,
        level: Number(data.level),
        is_active: Boolean(data.is_active),
      };

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const json = await res.json();

      if (!res.ok) {
        if (json.errors && typeof json.errors === 'object') {
          Object.keys(json.errors).forEach((fieldKey) => {
            const errorMsg = Array.isArray(json.errors[fieldKey])
              ? json.errors[fieldKey][0]
              : json.errors[fieldKey];
            form.setError(fieldKey as any, { type: "server", message: errorMsg });
          });
          throw new Error("Silakan periksa inputan yang berwarna merah.");
        }
        throw new Error(json.message || json.error || `Gagal menyimpan (Status ${res.status})`);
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
      let instId = "", instLabel = "";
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
      <header className="flex h-16 items-center gap-2 px-4 border-b border-zinc-800">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4 bg-zinc-700" />
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumb?.map((item, index) => (
              <Fragment key={index}>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href={item.href} className="text-zinc-400 hover:text-white">
                    {item.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {index + 1 !== breadcrumb.length && (
                  <BreadcrumbSeparator className="hidden md:block ml-1 text-zinc-600" />
                )}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <main className="w-full px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {id ? (isDetail ? `Detail ${title}` : `Edit ${title}`) : `Create ${title}`}
            </h1>
            <p className="text-sm text-zinc-400">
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
                    <FormLabel className="text-zinc-200">Institution</FormLabel>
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
                      <FormLabel className="text-zinc-200">Name</FormLabel>
                      <FormControl>
                        <Input
                          disabled={isDetail}
                          placeholder="e.g. Kelas 10 A"
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500"
                        />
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
                      <FormLabel className="text-zinc-200">Code</FormLabel>
                      <FormControl>
                        <Input
                          disabled={isDetail}
                          placeholder="e.g. K10A"
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500"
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
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-zinc-200">Type</FormLabel>
                      <FormControl>
                        <select
                          // Style Dark Mode untuk Select Biasa
                          className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                      <FormLabel className="text-zinc-200">Level</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isDetail}
                          {...field}
                          value={field.value as number ?? ""}
                          onChange={(e) => field.onChange(e.target.value)}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500"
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
                      <FormLabel className="text-zinc-200">Major</FormLabel>
                      <FormControl>
                        <Input
                          disabled={isDetail}
                          placeholder="e.g. Science / IPA"
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500"
                        />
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
                      <FormLabel className="text-zinc-200">Department</FormLabel>
                      <FormControl>
                        <Input
                          disabled={isDetail}
                          placeholder="e.g. Engineering"
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500"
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
                  name="academic_year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-zinc-200">Academic Year</FormLabel>
                      <FormControl>
                        <Input
                          disabled={isDetail}
                          placeholder="e.g. 2024/2025"
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 mt-8">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base text-zinc-200">Active Status</FormLabel>
                      </div>
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          disabled={isDetail}
                          onChange={(e) => field.onChange(e.target.checked)}
                          className="h-5 w-5 accent-purple-600 bg-zinc-950 border-zinc-700 rounded focus:ring-purple-600"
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
                  className="border-zinc-700 bg-transparent text-white hover:bg-zinc-800 hover:text-white"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  hidden={isDetail}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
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