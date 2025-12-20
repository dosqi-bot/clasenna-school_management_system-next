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

// 1. GANTI KE ASYNC SELECT
import AsyncSelect from "react-select/async";

// --- KONSTANTA URL ---
const API_BASE_URL = "/api";

// --- SCHEMA ---
const formSchema = z.object({
  institution_id: z.string().min(1, "Institution is required"),
  plan_id: z.string().min(1, "Plan is required"),
  start_date: z.string().min(1, "Start Date is required"),
  end_date: z.string().min(1, "End Date is required"),
  status: z.string().optional(),
  is_renewal: z.boolean().optional(),
});

// --- STYLES REACT-SELECT ---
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

  // 2. STATE UNTUK MENYIMPAN OBJECT PILIHAN TERPILIH (LABEL & VALUE)
  // Ini penting agar saat Edit, nama Institusi/Plan muncul (bukan cuma ID)
  const [selectedInst, setSelectedInst] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  const getSafeToken = () => {
    if (typeof window === "undefined") return "";
    try {
      const raw = localStorage.getItem("user_data");
      if (!raw) return "";
      const data = JSON.parse(raw);
      return data.token || data.access_token || data.data?.token || "";
    } catch (e) {
      return "";
    }
  };

  const parseResponseData = (json: any): any[] => {
    if (Array.isArray(json)) return json;
    if (json.data && Array.isArray(json.data)) return json.data;
    if (json.data?.data && Array.isArray(json.data.data)) return json.data.data;
    return [];
  };

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      institution_id: "",
      plan_id: "",
      start_date: "",
      end_date: "",
      status: "active",
      is_renewal: false,
    },
    mode: "onChange",
  });

  // --- 3. FUNGSI LOAD OPTIONS (ASYNC) ---

  // A. Load Institutions (Searchable)
  const loadInstitutions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`${API_BASE_URL}/institutions`, window.location.origin);
      // Limit 10, Search by name.ilike
      url.searchParams.append("limit", "10");
      url.searchParams.append("status", "active");
      if (inputValue) {
        url.searchParams.append("name.ilike", inputValue);
      }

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

  // B. Load Plans (Searchable)
  const loadPlans = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`${API_BASE_URL}/plans`, window.location.origin);
      // Limit 10, Search by name.ilike
      url.searchParams.append("limit", "10");
      if (inputValue) {
        url.searchParams.append("name.ilike", inputValue);
      }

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

      const payload = {
        ...data,
        start_date: new Date(data.start_date).toISOString(),
        end_date: new Date(data.end_date).toISOString(),
        is_renewal: Boolean(data.is_renewal),
      };

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || json.error || `Error ${res.status}`);
      }

      toast.success(json.message || "Berhasil disimpan!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      toast.error("Gagal Menyimpan", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  // --- 4. PRE-FILL DATA SAAT EDIT (Agar Nama Muncul di Dropdown) ---
  useEffect(() => {
    if (defaultValues) {
      // 1. Set Form Values (ID)
      let instId = "";
      let instObj = null; // Menyimpan Nama Institusi

      if (defaultValues.institution) {
        // Jika backend kirim nested object (Ideal)
        instId = defaultValues.institution.id;
        instObj = { label: defaultValues.institution.name, value: instId };
      } else if (defaultValues.institution_id) {
        // Jika backend cuma kirim ID string
        instId = typeof defaultValues.institution_id === 'object' ? defaultValues.institution_id.id : defaultValues.institution_id;
        // Note: Jika cuma ID, kita tidak tahu Namanya untuk ditampilkan di label.
        // AsyncSelect akan fetch options default, kalau ID ada disitu akan tampil.
      }

      let planId = "";
      let planObj = null;

      if (defaultValues.plan) {
        planId = defaultValues.plan.id;
        planObj = { label: defaultValues.plan.name, value: planId };
      } else if (defaultValues.plan_id) {
        planId = typeof defaultValues.plan_id === 'object' ? defaultValues.plan_id.id : defaultValues.plan_id;
      }

      form.reset({
        institution_id: instId,
        plan_id: planId,
        start_date: defaultValues.start_date?.split("T")[0] || "",
        end_date: defaultValues.end_date?.split("T")[0] || "",
        status: defaultValues.status || "active",
        is_renewal: defaultValues.is_renewal || false,
      });

      // Update State agar AsyncSelect menampilkan Label yang benar
      if (instObj) setSelectedInst(instObj);
      if (planObj) setSelectedPlan(planObj);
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
              {id ? (isDetail ? `Detail ${title}` : `Edit ${title}`) : `Create ${title}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isDetail ? "" : "Lengkapi data subscription di bawah ini."}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <div className="grid grid-cols-2 gap-4">
                {/* --- ASYNC SELECT INSTITUTION --- */}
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
                          defaultOptions // Load 10 data pertama saat diklik
                          loadOptions={loadInstitutions} // Load sisanya saat diketik
                          value={selectedInst} // Pakai state lokal untuk tampilan Label
                          onChange={(option: any) => {
                            field.onChange(option?.value || ""); // Simpan ID ke Form
                            setSelectedInst(option); // Simpan Label ke UI
                          }}
                          placeholder="Search Institution..."
                          isClearable
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* --- ASYNC SELECT PLAN --- */}
                <FormField
                  control={form.control}
                  name="plan_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plan</FormLabel>
                      <FormControl>
                        <AsyncSelect
                          styles={customStyles}
                          isDisabled={isDetail}
                          cacheOptions
                          defaultOptions
                          loadOptions={loadPlans}
                          value={selectedPlan}
                          onChange={(option: any) => {
                            field.onChange(option?.value || "");
                            setSelectedPlan(option);
                          }}
                          placeholder="Search Plan..."
                          isClearable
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
                  name="start_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" disabled={isDetail} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="end_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <Input type="date" disabled={isDetail} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={isDetail}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="expired">Expired</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_renewal"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Renewal</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Is this a renewal subscription?
                      </div>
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
