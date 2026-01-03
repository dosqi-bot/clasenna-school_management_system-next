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
// Pastikan VS Code sudah di-reload agar import ini terbaca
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

  // --- 2. FORM SETUP (AUTO INFERENCE) ---
  // Kita hapus generic <FormValues> agar TS tidak bingung mencocokkan tipe input/output coercion
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      learning_group_id: "",
      type: "attendance" as "attendance" | "quiz", // Casting manual biar aman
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
      // 1. Ambil Token & User Data dengan lebih teliti
      const tokenRaw = localStorage.getItem("user_data");
      const userData = JSON.parse(tokenRaw || "{}");

      // Coba cari User ID di berbagai kemungkinan lokasi object
      // (Sesuaikan dengan struktur response login Anda)
      const userId = userData.user?.id ||         // Jika user langsung di root
        userData.data?.user?.id ||   // Jika user di dalam data
        userData.data?.id ||         // Jika id langsung di data
        userData.id ||               // Jika id di root
        "";

      const token = userData.token || userData.data?.token || "";

      if (!userId) {
        throw new Error("User ID tidak ditemukan. Silakan Logout dan Login ulang.");
      }

      // 2. Validasi Manual Tanggal (Mencegah error 'gtfield')
      const startDate = new Date(data.start_time);
      const expireDate = new Date(data.expires_at);

      if (expireDate <= startDate) {
        throw new Error("Waktu 'Expires At' harus LEBIH AKHIR dari 'Start Time'");
      }

      // 3. Siapkan Payload
      const payload = {
        ...data,
        start_time: startDate.toISOString(),
        end_time: new Date(data.end_time).toISOString(),
        expires_at: expireDate.toISOString(),
        created_user_id: userId, // Pastikan ini terisi string UUID
      };

      // Debugging: Intip apa yang dikirim ke backend (Cek Console Browser)
      console.log("Payload dikirim:", payload);

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;
      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const json = await res.json();

      if (!res.ok) {
        // Tampilkan pesan error detail dari backend jika ada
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
      <header className="flex h-16 items-center gap-2 px-4 border-b">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumb?.map((item, i) => (
              <Fragment key={i}>
                <BreadcrumbItem>
                  {i === breadcrumb.length - 1 ? (
                    <span className="font-normal text-foreground">{item.name}</span>
                  ) : (
                    <BreadcrumbLink href={item.href}>{item.name}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {i < breadcrumb.length - 1 && <BreadcrumbSeparator />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <main className="w-full px-6 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold">{id ? (isDetail ? "Detail Barcode" : "Edit Barcode") : "Create Barcode"}</h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <div className="grid grid-cols-2 gap-4">
                {/* NOTE: 'control={form.control as any}' digunakan untuk mem-bypass 
                    error strict typing TypeScript yang kadang muncul karena perbedaan 
                    versi Zod & React Hook Form. Ini aman digunakan.
                */}
                <FormField control={form.control as any} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isDetail}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="attendance">Attendance</SelectItem>
                        <SelectItem value="quiz">Quiz</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="learning_group_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Group</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isDetail}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select Group" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {learningGroups.map((g) => (
                          <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border p-4 rounded-lg bg-gray-50">
                <FormField control={form.control as any} name="start_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl><Input type="datetime-local" {...field} disabled={isDetail} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="end_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl><Input type="datetime-local" {...field} disabled={isDetail} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="expires_at" render={({ field }) => (
                  <FormItem>
                    <FormLabel>QR Expires At</FormLabel>
                    <FormControl><Input type="datetime-local" {...field} disabled={isDetail} /></FormControl>
                    <FormDescription className="text-xs">Usually same as End Time</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control as any} name="late_tolerance_minutes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Late Tolerance (Min)</FormLabel>
                    <FormControl><Input type="number" {...field} disabled={isDetail} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control as any} name="require_near_school" render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mt-6">
                    <div className="space-y-0.5">
                      <FormLabel>Require Near School</FormLabel>
                      <FormDescription className="text-xs">Must be within radius</FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} disabled={isDetail} />
                    </FormControl>
                  </FormItem>
                )} />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push(pageRoute.list)}>Back</Button>
                {!isDetail && <Button type="submit" disabled={loading}>{loading ? <Loader2Icon className="animate-spin mr-2" /> : "Save"}</Button>}
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}