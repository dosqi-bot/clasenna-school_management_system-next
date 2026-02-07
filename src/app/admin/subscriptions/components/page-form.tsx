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

  // State untuk Label Dropdown
  const [selectedInst, setSelectedInst] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  // --- STYLE KHUSUS UNGU GELAP (Deep Purple Theme) ---
  const customStyles = {
    // 1. KOTAK INPUT UTAMA
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: isDetail ? "#2e1065" : "#2e1065", // Background Ungu Gelap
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

  // --- FUNGSI LOAD OPTIONS ---
  const loadInstitutions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];
    try {
      const url = new URL(`${API_BASE_URL}/institutions`, window.location.origin);
      url.searchParams.append("limit", "10");
      url.searchParams.append("status", "active");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      const list = parseResponseData(json);
      return list.map((item: any) => ({ label: item.name, value: item.id }));
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const loadPlans = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];
    try {
      const url = new URL(`${API_BASE_URL}/plans`, window.location.origin);
      url.searchParams.append("limit", "10");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      const list = parseResponseData(json);
      return list.map((item: any) => ({ label: item.name, value: item.id }));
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || json.error || `Error ${res.status}`);

      toast.success(json.message || "Berhasil disimpan!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      toast.error("Gagal Menyimpan", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (defaultValues) {
      let instId = "", instObj = null;
      if (defaultValues.institution) {
        instId = defaultValues.institution.id;
        instObj = { label: defaultValues.institution.name, value: instId };
      } else if (defaultValues.institution_id) {
        instId = typeof defaultValues.institution_id === 'object' ? defaultValues.institution_id.id : defaultValues.institution_id;
      }

      let planId = "", planObj = null;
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

      if (instObj) setSelectedInst(instObj);
      if (planObj) setSelectedPlan(planObj);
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
              <div key={index} className="flex items-center">
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href={item.href} className="text-zinc-400 hover:text-white">
                    {item.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {index + 1 !== breadcrumb.length && (
                  <BreadcrumbSeparator className="hidden md:block ml-1 text-zinc-600" />
                )}
              </div>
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
              {isDetail ? "" : "Lengkapi data subscription di bawah ini."}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <div className="grid grid-cols-2 gap-4">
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
                          value={selectedInst}
                          onChange={(option: any) => {
                            field.onChange(option?.value || "");
                            setSelectedInst(option);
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
                  name="plan_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-zinc-200">Plan</FormLabel>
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
                      <FormLabel className="text-zinc-200">Start Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          disabled={isDetail}
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500 [color-scheme:dark]"
                        />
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
                      <FormLabel className="text-zinc-200">End Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          disabled={isDetail}
                          {...field}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500 [color-scheme:dark]"
                        />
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
                    <FormLabel className="text-zinc-200">Status</FormLabel>
                    <FormControl>
                      <select
                        // Style Dark Mode untuk Select Biasa
                        className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base text-zinc-200">Renewal</FormLabel>
                      <div className="text-sm text-zinc-400">
                        Is this a renewal subscription?
                      </div>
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