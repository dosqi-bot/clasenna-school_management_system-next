"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { pageRoute, apiPath } from "../page.config";
import Select from "react-select";
import AsyncSelect from "react-select/async";
import { customSelectStyles } from "@/lib/utils";

const formSchema = z.object({
  learning_group_id: z.string().min(1, "Learning Group is required"),
  type: z.enum(["attendance", "quiz"]),
  start_time: z.string().min(1, "Start time is required"),
  end_time: z.string().min(1, "End time is required"),
  expires_at: z.string().min(1, "Expiration time is required"),
  late_tolerance_minutes: z.coerce.number().min(0, "Must be positive number"),
  require_near_school: z.boolean().default(false),
});

const typeOptions = [
  { value: "attendance", label: "Attendance" },
  { value: "quiz", label: "Quiz" },
];

interface Props {
  id?: string;
  defaultValues?: any;
  isDetail?: boolean;
  breadcrumb?: PageBreadcrumb[];
}

export default function PageForm({ id, defaultValues, isDetail, breadcrumb }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedLearningGroup, setSelectedLearningGroup] = useState<any>(null);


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
      learning_group_id: "",
      type: "attendance" as "attendance" | "quiz",
      start_time: "",
      end_time: "",
      expires_at: "",
      late_tolerance_minutes: 15,
      require_near_school: false,
    },
  });

  const loadLearningGroups = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];
    try {
      const url = new URL(`/api/learning-groups`, window.location.origin);
      url.searchParams.append("limit", "10");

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


  useEffect(() => {
    if (defaultValues) {
      const formatDateTime = (dateStr: string) => {
        if (!dateStr) return "";
        return new Date(dateStr).toISOString().slice(0, 16);
      };

      let lgId = "";
      let lgLabel = "";

      if (defaultValues.learning_group) {
        lgId = defaultValues.learning_group.id;
        lgLabel = defaultValues.learning_group.name;
      } else if (defaultValues.learning_group_id) {
        lgId = typeof defaultValues.learning_group_id === 'object'
          ? defaultValues.learning_group_id.id
          : defaultValues.learning_group_id;
        lgLabel = lgId;
      }

      form.reset({
        learning_group_id: lgId,
        type: defaultValues.type,
        late_tolerance_minutes: defaultValues.late_tolerance_minutes,
        require_near_school: defaultValues.require_near_school,
        start_time: formatDateTime(defaultValues.start_time),
        end_time: formatDateTime(defaultValues.end_time),
        expires_at: formatDateTime(defaultValues.expires_at),
      });


      if (lgId) {
        setSelectedLearningGroup({ label: lgLabel, value: lgId });
      }
    }
  }, [defaultValues, form]);

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const tokenRaw = localStorage.getItem("user_data");
      const userData = JSON.parse(tokenRaw || "{}");

      const userId = userData.user?.id || userData.data?.user?.id || userData.data?.id || userData.id || "";
      const token = userData.token || userData.data?.token || "";

      if (!userId) {
        throw new Error("User ID tidak ditemukan. Silakan Logout dan Login ulang.");
      }

      const startDate = new Date(data.start_time);
      const expireDate = new Date(data.expires_at);

      if (expireDate <= startDate) {
        throw new Error("Waktu 'Expires At' harus LEBIH AKHIR dari 'Start Time'");
      }

      const payload = {
        ...data,
        start_time: startDate.toISOString(),
        end_time: new Date(data.end_time).toISOString(),
        expires_at: expireDate.toISOString(),
        created_user_id: userId,
      };

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;
      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const json = await res.json();

      if (!res.ok) {
        const detailError = json.error || json.message;
        throw new Error(detailError || "Gagal menyimpan data");
      }

      toast.success(id ? "Barcode updated" : "Barcode created");
      router.push(pageRoute.list);
    } catch (err: any) {
      console.error("Submit Error:", err);
      toast.error("Gagal!", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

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
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold text-white">
            {id ? (isDetail ? "Detail Barcode" : "Edit Barcode") : "Create Barcode"}
          </h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <div className="grid grid-cols-2 gap-4">
                {/* --- SELECT TYPE --- */}
                <FormField control={form.control as any} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>

                    <FormControl>
                      <Select
                        styles={customSelectStyles}
                        isDisabled={isDetail}
                        options={typeOptions}
                        value={typeOptions.find(opt => opt.value === field.value)}
                        onChange={(option: any) => field.onChange(option?.value || "")}
                        placeholder="Select Status..."
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )} />

                {/* --- SELECT LEARNING GROUP --- */}
                <FormField control={form.control as any} name="learning_group_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Group</FormLabel>

                    <FormControl>
                      <AsyncSelect
                        styles={customSelectStyles}
                        isDisabled={isDetail}
                        cacheOptions
                        defaultOptions
                        loadOptions={loadLearningGroups}
                        value={selectedLearningGroup}
                        onChange={(option: any) => {
                          field.onChange(option?.value || "");
                          setSelectedLearningGroup(option);
                        }}
                        placeholder="Search Institution..."
                        isClearable
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* --- DATE TIME SECTION --- */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#FFFFFF26] p-4 rounded-lg bg-transparent">
                <FormField control={form.control as any} name="start_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        {...field}
                        disabled={isDetail}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="end_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        {...field}
                        disabled={isDetail}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="expires_at" render={({ field }) => (
                  <FormItem>
                    <FormLabel>QR Expires At</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        {...field}
                        disabled={isDetail}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control as any} name="late_tolerance_minutes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Late Tolerance (Min)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        disabled={isDetail}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="require_near_school" render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-[#FFFFFF26] p-3 shadow-sm mt-6">
                    <div className="space-y-0.5">
                      <FormLabel>Require Near School</FormLabel>
                      <FormDescription className="text-xs text-[#c4b5fd]">Must be within radius</FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isDetail}
                        className="data-[state=checked]:bg-purple-600 data-[state=unchecked]:bg-[#2e1065] border-[#581c87]"
                      />
                    </FormControl>
                  </FormItem>
                )} />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(pageRoute.list)}
                  className="border-[#581c87] bg-transparent text-white hover:bg-[#2e1065] hover:text-white"
                >
                  Back
                </Button>
                {!isDetail && (
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {loading ? <Loader2Icon className="animate-spin mr-2" /> : "Save"}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}