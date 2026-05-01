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
import Select from "react-select";
import { customSelectStyles, parseResponseData } from "@/lib/utils";

const formSchema = z.object({
  institution_id: z.string().min(1, "Institution is required"),
  plan_id: z.string().min(1, "Plan is required"),
  start_date: z.string().min(1, "Start Date is required"),
  end_date: z.string().min(1, "End Date is required"),
  status: z.string().optional(),
  is_renewal: z.boolean().optional(),
});

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "In Active" },
  { value: "expired", label: "Expired" },
];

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
  const [selectedInst, setSelectedInst] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  const getSafeToken = () => {
    if (typeof window === "undefined") return "";
    try {
      const raw = localStorage.getItem("user_data");
      if (!raw) return "";
      const data = JSON.parse(raw);
      return data.token || data.access_token || data.data?.token || "";
    } catch {
      return "";
    }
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
      const url = new URL(`/api/plans`, window.location.origin);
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
    if (!defaultValues) return;

    const instId =
      defaultValues.institution?.id ||
      (typeof defaultValues.institution_id === "object"
        ? defaultValues.institution_id.id
        : defaultValues.institution_id) ||
      "";

    const planId =
      defaultValues.plan?.id ||
      (typeof defaultValues.plan_id === "object"
        ? defaultValues.plan_id.id
        : defaultValues.plan_id) ||
      "";

    form.reset({
      institution_id: instId,
      plan_id: planId,
      start_date: defaultValues.start_date?.split("T")[0] || "",
      end_date: defaultValues.end_date?.split("T")[0] || "",
      status: defaultValues.status || "active",
      is_renewal: defaultValues.is_renewal || false,
    });

    if (defaultValues.institution) {
      setSelectedInst({
        label: defaultValues.institution.name,
        value: defaultValues.institution.id,
      });
    }

    if (defaultValues.plan) {
      setSelectedPlan({
        label: defaultValues.plan.name,
        value: defaultValues.plan.id,
      });
    }
  }, [defaultValues, form]);

  useEffect(() => {
    const init = async () => {
      if (!defaultValues) return;

      const instId =
        defaultValues.institution?.id ||
        defaultValues.institution_id;

      const planId =
        defaultValues.plan?.id ||
        defaultValues.plan_id;

      if (instId && !defaultValues.institution) {
        const insts = await loadInstitutions("");
        const found = insts.find((x) => x.value === instId);
        if (found) setSelectedInst(found);
      }

      if (planId && !defaultValues.plan) {
        const plans = await loadPlans("");
        const found = plans.find((x) => x.value === planId);
        if (found) setSelectedPlan(found);
      }
    };

    init();
  }, [defaultValues]);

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
                      <FormLabel>Institution</FormLabel>
                      <FormControl>
                        <AsyncSelect
                          styles={customSelectStyles}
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
                      <FormLabel>Plan</FormLabel>
                      <FormControl>
                        <AsyncSelect
                          styles={customSelectStyles}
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
                        <Input
                          type="date"
                          disabled={isDetail}
                          {...field}
                          className=" text-white placeholder:text-zinc-500 [color-scheme:dark]"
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
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          disabled={isDetail}
                          {...field}
                          className=" text-white placeholder:text-zinc-500 [color-scheme:dark]"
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
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <Select
                        styles={customSelectStyles}
                        isDisabled={isDetail}
                        options={statusOptions}
                        value={statusOptions.find(opt => opt.value === field.value)}
                        onChange={(option: any) => field.onChange(option?.value || "")}
                      />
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
                  className="border-[#581c87] bg-transparent text-white hover:bg-[#2e1065] hover:text-white"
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