"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Loader2Icon, MapPin } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { pageRoute, apiPath } from "../page.config";

// Schema Validasi
const formSchema = z.object({
  user_id: z.string().min(1, "User is required"),
  qr_code: z.string().min(1, "QR Code is required"),
  latitude: z.coerce.number().refine(val => val !== 0, "Latitude required"),
  longitude: z.coerce.number().refine(val => val !== 0, "Longitude required"),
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

  // State Data
  const [users, setUsers] = useState<{ id: string; name: string; email?: string }[]>([]);
  // 👇 STATE BARU: Untuk menyimpan data barcode
  const [barcodes, setBarcodes] = useState<{ id: string; code: string; learning_group_name?: string; type?: string }[]>([]);

  const [locationLoading, setLocationLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      user_id: "",
      qr_code: "", // Nanti diisi dari Dropdown
      latitude: 0,
      longitude: 0,
    },
  });

  // 1. Fetch Users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const tokenRaw = localStorage.getItem("user_data");
        const token = tokenRaw ? JSON.parse(tokenRaw).token : "";
        const res = await fetch(`/api/users?limit=100`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.data?.data) {
          setUsers(json.data.data);
        }
      } catch (e) {
        console.error("Failed fetching users", e);
      }
    };
    fetchUsers();
  }, []);

  // 2. 👇 FETCH BARCODES (NEW)
  useEffect(() => {
    const fetchBarcodes = async () => {
      try {
        const tokenRaw = localStorage.getItem("user_data");
        const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

        // Ambil data barcode, urutkan dari yang terbaru
        const res = await fetch(`/api/barcodes?limit=100&sortOrder=desc`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.data?.data) {
          setBarcodes(json.data.data);
        }
      } catch (e) {
        console.error("Failed fetching barcodes", e);
      }
    };
    fetchBarcodes();
  }, []);

  // 3. Set Default Values (Edit Mode)
  useEffect(() => {
    if (defaultValues) {
      form.reset({
        user_id: defaultValues.user_id,
        qr_code: defaultValues.qr_code,
        latitude: defaultValues.latitude,
        longitude: defaultValues.longitude,
      });
    }
  }, [defaultValues, form]);

  // 4. Fungsi Ambil Lokasi Browser
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported by this browser.");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue("latitude", position.coords.latitude);
        form.setValue("longitude", position.coords.longitude);
        toast.success("Location acquired!");
        setLocationLoading(false);
      },
      (error) => {
        toast.error("Unable to retrieve location: " + error.message);
        setLocationLoading(false);
      }
    );
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const tokenRaw = localStorage.getItem("user_data");
      const userData = JSON.parse(tokenRaw || "{}");
      const token = userData.token;

      // Endpoint tetap menggunakan scan-qr sesuai request sebelumnya
      const url = id ? `${apiPath}/${id}` : `${apiPath}`; // Note: Logic create pakai scan-qr ada di api route

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || json.error || "Failed to save");

      toast.success(id ? "Log updated" : "Log created successfully");
      router.push(pageRoute.list);
    } catch (err: any) {
      toast.error("Error", { description: err.message });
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
          <h1 className="text-2xl font-bold">{id ? (isDetail ? "Detail Log" : "Edit Log") : "Create Attendance Log"}</h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              {/* User Selection */}
              <FormField control={form.control as any} name="user_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>User</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isDetail}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select User" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name} ({u.email || "No Email"})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              {/* QR Code Selection (Dropdown dari Barcode) */}
              <FormField control={form.control as any} name="qr_code" render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Barcode / QR Code</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isDetail}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select active barcode..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {barcodes.map((b) => (
                        <SelectItem key={b.id} value={b.code}>
                          {/* Tampilan: [TYPE] CODE - GROUP NAME */}
                          <span className="font-mono font-bold mr-2">[{b.type?.toUpperCase()}]</span>
                          {b.code}
                          <span className="text-muted-foreground ml-2 text-xs">- {b.learning_group_name || "No Group"}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Location Group */}
              <div className="p-4 border rounded-lg bg-gray-50 space-y-4">
                <div className="flex justify-between items-center">
                  <FormLabel className="font-semibold">Location Coordinates</FormLabel>
                  {!isDetail && (
                    <Button type="button" size="sm" variant="secondary" onClick={handleGetLocation} disabled={locationLoading}>
                      {locationLoading ? <Loader2Icon className="animate-spin h-3 w-3 mr-2" /> : <MapPin className="h-3 w-3 mr-2" />}
                      Get My Location
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control as any} name="latitude" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Latitude</FormLabel>
                      <FormControl><Input type="number" step="any" {...field} disabled={isDetail} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control as any} name="longitude" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Longitude</FormLabel>
                      <FormControl><Input type="number" step="any" {...field} disabled={isDetail} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push(pageRoute.list)}>Back</Button>
                {!isDetail && <Button type="submit" disabled={loading}>{loading ? <Loader2Icon className="animate-spin mr-2" /> : "Save Log"}</Button>}
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}