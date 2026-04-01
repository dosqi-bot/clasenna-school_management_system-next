"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2Icon, Plus, Trash2 } from "lucide-react";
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

// --- 1. SKEMA VALIDASI ---
const formSchema = z.object({
  name: z.string().min(1, "Plan Name is required"),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  duration_in_days: z.coerce.number().min(1, "Duration must be at least 1 day"),
  features: z.array(
    z.object({
      key: z.string().min(1, "Key is required"),
      value: z.string().min(1, "Value is required"),
    })
  ),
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

  // --- 2. SETUP FORM ---
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      duration_in_days: 30,
      features: [{ key: "", value: "" }],
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "features" as never,
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const token = getSafeToken();
      if (!token) throw new Error("Sesi habis. Silakan login ulang.");

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || `Gagal menyimpan data (Error ${res.status})`);
      }

      toast.success(json.message || "Data Plan berhasil disimpan!");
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
      form.reset({
        name: defaultValues.name || "",
        description: defaultValues.description || "",
        price: defaultValues.price || 0,
        duration_in_days: defaultValues.duration_in_days || 30,
        features:
          defaultValues.features &&
            Array.isArray(defaultValues.features) &&
            defaultValues.features.length > 0
            ? defaultValues.features
            : [{ key: "", value: "" }],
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
                  ? `Detail ${title}`
                  : `Edit ${title}`
                : `Create ${title}`}
            </h1>
            <p className="text-sm text-zinc-400">
              {isDetail ? "" : `Atur paket langganan dan fitur-fiturnya.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Nama Plan */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plan Name</FormLabel>
                    <FormControl>
                      <Input
                        disabled={isDetail}
                        placeholder="e.g. Basic Plan"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Harga & Durasi */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (IDR)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isDetail}
                          placeholder="0"
                          {...field}
                          value={field.value as number ?? ""}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration_in_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (Days)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isDetail}
                          placeholder="30"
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

              {/* Deskripsi */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        disabled={isDetail}
                        placeholder="Describe the plan..."
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* --- DYNAMIC FEATURES SECTION --- */}
              <div className="space-y-4 border p-4 rounded-md">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Plan Features</h3>
                  {!isDetail && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ key: "", value: "" })}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add Feature
                    </Button>
                  )}
                </div>

                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    {/* INPUT KEY */}
                    <FormField
                      control={form.control}
                      name={`features.${index}.key` as const}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              disabled={isDetail}
                              placeholder="Key (e.g. Max Users)"
                              {...field}
                              // 🛠️ PERBAIKAN: Cast value ke string
                              value={field.value as string ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* INPUT VALUE */}
                    <FormField
                      control={form.control}
                      name={`features.${index}.value` as const}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              disabled={isDetail}
                              placeholder="Value (e.g. 50)"
                              {...field}
                              // 🛠️ PERBAIKAN: Cast value ke string
                              value={field.value as string ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {!isDetail && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="mt-1 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              {/* ------------------------------- */}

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