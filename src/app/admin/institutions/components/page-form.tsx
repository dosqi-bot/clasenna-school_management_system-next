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
import Select from "react-select";
import { customSelectStyles } from "@/lib/utils";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(1, "Address is required"),

  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  status: z.string().optional(),
  file: z.any().optional(),
});

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "In Active" },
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
  const [previewAvatar, setPreviewAvatar] = useState("");

  // Helper untuk ambil token (Sama seperti di User)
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

  // Setup Form
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      address: "",
      latitude: 0,
      longitude: 0,
      status: "active",
      file: undefined,
    },
    mode: "onChange",
  });

  // --- 2. LOGIKA SUBMIT (Pakai FormData seperti User) ---
  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const token = getSafeToken();
      if (!token) throw new Error("Session expired. Please log in again.");

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;

      // Gunakan FormData karena ada Upload File & Backend User pakai ini
      const formData = new FormData();

      // Masukkan data text/number
      formData.append("name", data.name);
      formData.append("email", data.email);
      formData.append("address", data.address);
      formData.append("latitude", String(data.latitude));
      formData.append("longitude", String(data.longitude));
      formData.append("status", data.status || "active");

      // Masukkan File jika ada
      if (data.file) {
        formData.append("file", data.file);
      }

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
          // Jangan set Content-Type manual untuk FormData, biar browser yang atur boundary
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || `Failed to save data (Error ${res.status})`);
      }

      toast.success(json.message || "Institution data saved successfully!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to save", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Isi data form saat Edit
  useEffect(() => {
    if (defaultValues) {
      setPreviewAvatar(defaultValues.avatar_url ?? ""); // Preview gambar lama
      form.reset({
        name: defaultValues.name || "",
        email: defaultValues.email || "",
        address: defaultValues.address || "",
        latitude: defaultValues.latitude || 0,
        longitude: defaultValues.longitude || 0,
        status: defaultValues.status || "active",
        file: undefined,
      });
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
              {id
                ? isDetail
                  ? `${title} Details`
                  : `Edit ${title}`
                : `Create ${title}`}
            </h1>
            <p className="text-sm text-zinc-400">
              {isDetail ? "" : `Complete the ${title.toLowerCase()} data below.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              {/* INPUT NAME */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institution Name</FormLabel>
                    <FormControl>
                      <Input
                        disabled={isDetail}
                        placeholder="e.g. SMA Negeri 1"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* INPUT EMAIL */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        disabled={isDetail}
                        placeholder="school@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* INPUT ADDRESS */}
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input
                        disabled={isDetail}
                        placeholder="Full address"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                {/* INPUT LATITUDE */}
                <FormField
                  control={form.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Latitude</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          disabled={isDetail}
                          placeholder="-6.200000"
                          {...field}
                          // 🛠️ PERBAIKAN: Cast value secara manual agar tidak 'unknown'
                          value={field.value as number ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* INPUT LONGITUDE */}
                <FormField
                  control={form.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Longitude</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          disabled={isDetail}
                          placeholder="106.800000"
                          {...field}
                          // 🛠️ PERBAIKAN: Cast value secara manual agar tidak 'unknown'
                          value={field.value as number ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* INPUT STATUS */}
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
                        placeholder="Select Status..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* INPUT FILE UPLOAD (Hanya muncul jika bukan mode View Detail) */}
              {!isDetail && (
                <>
                  <FormField
                    control={form.control}
                    name="file"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo / Avatar (Optional)</FormLabel>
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
                            className="file:text-white file:bg-purple-600 file:border-0 file:rounded-md file:mr-4 file:ml-[-8px] file:px-4 cursor-pointer"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {previewAvatar && (
                    <img
                      src={previewAvatar}
                      alt="Preview"
                      className="h-40 w-40 rounded-md object-cover border mt-2"
                    />
                  )}
                </>
              )}

              <div className="flex justify-end gap-3 mt-10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(redirect ?? pageRoute.list)}
                  className="border-[#581c87] bg-transparent text-white hover:bg-[#2e1065] hover:text-white"
                >
                  Back
                </Button>
                <Button type="submit" disabled={loading} hidden={isDetail}>
                  {loading ? (
                    <>
                      <Loader2Icon className="animate-spin mr-2 h-4 w-4" />{" "}
                      Loading...
                    </>
                  ) : id ? (
                    "Edit"
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}
