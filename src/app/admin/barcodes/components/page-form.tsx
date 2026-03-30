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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { pageRoute, apiPath } from "../page.config";

// --- 1. SCHEMA ---
const formSchema = z.object({
  learning_group_id: z.string().min(1, "Learning Group is required"),
  type: z.enum(["attendance", "quiz"]),
  start_time: z.string().min(1, "Start time is required"),
  end_time: z.string().min(1, "End time is required"),
  expires_at: z.string().min(1, "Expiration time is required"),
  late_tolerance_minutes: z.coerce.number().min(0, "Must be positive number"),
  require_near_school: z.boolean().default(false),
});

interface Props {
  id?: string;
  defaultValues?: any;
  isDetail?: boolean;
  breadcrumb?: PageBreadcrumb[];
}

export default function PageForm({ id, defaultValues, isDetail, breadcrumb }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [learningGroups, setLearningGroups] = useState<{ id: string, name: string }[]>([]);

  // --- 2. FORM SETUP ---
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

  // Fetch Learning Groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const tokenRaw = localStorage.getItem("user_data");
        const token = tokenRaw ? JSON.parse(tokenRaw).token : "";
        const res = await fetch(`/api/learning-groups?limit=100`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.data?.data) {
          setLearningGroups(json.data.data);
        }
      } catch (e) {
        console.error("Failed fetching groups", e);
      }
    };
    fetchGroups();
  }, []);

  // Set Default Values
  useEffect(() => {
    if (defaultValues) {
      const formatDateTime = (dateStr: string) => {
        if (!dateStr) return "";
        return new Date(dateStr).toISOString().slice(0, 16);
      };

      form.reset({
        learning_group_id: defaultValues.learning_group_id,
        type: defaultValues.type,
        late_tolerance_minutes: defaultValues.late_tolerance_minutes,
        require_near_school: defaultValues.require_near_school,
        start_time: formatDateTime(defaultValues.start_time),
        end_time: formatDateTime(defaultValues.end_time),
        expires_at: formatDateTime(defaultValues.expires_at),
      });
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
      <header className="flex h-16 items-center gap-2 px-4 border-b border-zinc-800">
        <SidebarTrigger className="-ml-1 text-white" />
        <Separator orientation="vertical" className="mr-1 h-4 bg-zinc-700" />
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumb?.map((item, i) => (
              <Fragment key={i}>
                <BreadcrumbItem>
                  {i === breadcrumb.length - 1 ? (
                    <span className="font-normal text-white">{item.name}</span>
                  ) : (
                    <BreadcrumbLink href={item.href} className="text-zinc-400 hover:text-white">
                      {item.name}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {i < breadcrumb.length - 1 && <BreadcrumbSeparator className="text-zinc-600" />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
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
                    <FormLabel className="text-zinc-200">Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isDetail}>
                      <FormControl>
                        {/* 👇 Warna Ungu Gelap (#2e1065) & Border Ungu (#581c87) 👇 */}
                        <SelectTrigger className="bg-[#2e1065] border-[#581c87] text-white hover:border-[#a855f7] focus:ring-0 focus:border-[#a855f7]">
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                      </FormControl>
                      {/* 👇 Background menu dropdown Ungu Gelap 👇 */}
                      <SelectContent className="bg-[#2e1065] border-[#581c87] text-white shadow-xl">
                        <SelectItem value="attendance" className="focus:bg-[#5b21b6] focus:text-white cursor-pointer">Attendance</SelectItem>
                        <SelectItem value="quiz" className="focus:bg-[#5b21b6] focus:text-white cursor-pointer">Quiz</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* --- SELECT LEARNING GROUP --- */}
                <FormField control={form.control as any} name="learning_group_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-200">Learning Group</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isDetail}>
                      <FormControl>
                        {/* 👇 Warna Ungu Gelap (#2e1065) & Border Ungu (#581c87) 👇 */}
                        <SelectTrigger className="bg-[#2e1065] border-[#581c87] text-white hover:border-[#a855f7] focus:ring-0 focus:border-[#a855f7]">
                          <SelectValue placeholder="Select Group" />
                        </SelectTrigger>
                      </FormControl>
                      {/* 👇 Background menu dropdown Ungu Gelap 👇 */}
                      <SelectContent className="bg-[#2e1065] border-[#581c87] text-white shadow-xl">
                        {learningGroups.map((g) => (
                          <SelectItem key={g.id} value={g.id} className="focus:bg-[#5b21b6] focus:text-white cursor-pointer">
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* --- DATE TIME SECTION --- */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#581c87] p-4 rounded-lg bg-transparent">
                <FormField control={form.control as any} name="start_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-200">Start Time</FormLabel>
                    <FormControl>
                      {/* 👇 Warna Ungu Gelap (#2e1065) & Border Ungu (#581c87) 👇 */}
                      <Input
                        type="datetime-local"
                        {...field}
                        disabled={isDetail}
                        className="bg-[#2e1065] border-[#581c87] text-white [color-scheme:dark] hover:border-[#a855f7] focus-visible:ring-0 focus-visible:border-[#a855f7]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="end_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-200">End Time</FormLabel>
                    <FormControl>
                      {/* 👇 Warna Ungu Gelap (#2e1065) & Border Ungu (#581c87) 👇 */}
                      <Input
                        type="datetime-local"
                        {...field}
                        disabled={isDetail}
                        className="bg-[#2e1065] border-[#581c87] text-white [color-scheme:dark] hover:border-[#a855f7] focus-visible:ring-0 focus-visible:border-[#a855f7]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="expires_at" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-200">QR Expires At</FormLabel>
                    <FormControl>
                      {/* 👇 Warna Ungu Gelap (#2e1065) & Border Ungu (#581c87) 👇 */}
                      <Input
                        type="datetime-local"
                        {...field}
                        disabled={isDetail}
                        className="bg-[#2e1065] border-[#581c87] text-white [color-scheme:dark] hover:border-[#a855f7] focus-visible:ring-0 focus-visible:border-[#a855f7]"
                      />
                    </FormControl>
                    <FormDescription className="text-xs text-[#c4b5fd]">Usually same as End Time</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control as any} name="late_tolerance_minutes" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-200">Late Tolerance (Min)</FormLabel>
                    <FormControl>
                      {/* 👇 Warna Ungu Gelap (#2e1065) & Border Ungu (#581c87) 👇 */}
                      <Input
                        type="number"
                        {...field}
                        disabled={isDetail}
                        className="bg-[#2e1065] border-[#581c87] text-white hover:border-[#a855f7] focus-visible:ring-0 focus-visible:border-[#a855f7]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="require_near_school" render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-[#581c87] p-3 shadow-sm mt-6">
                    <div className="space-y-0.5">
                      <FormLabel className="text-zinc-200">Require Near School</FormLabel>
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