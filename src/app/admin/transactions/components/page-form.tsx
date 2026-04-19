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
import Select from "react-select";
import { customSelectStyles } from "@/lib/utils";

const paymentOptions = [
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "gateway", label: "Gateway" },
  { value: "cash", label: "Cash" }
];

const transactionOptions = [
  { value: "subscription", label: "Subscription" },
  { value: "renewal", label: "Renewal" },
  { value: "refund", label: "Refund" }
];

const formSchema = z.object({
  subscription_id: z.string().min(1, "Subscription ID is required"),
  amount: z.coerce.number().min(0, "Amount must be 0 or greater"),
  payment_method: z.string().min(1, "Payment Method is required"),
  reference_code: z.string().min(1, "Reference Code is required"),
  transaction_type: z.string().min(1, "Transaction Type is required"),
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
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);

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
      subscription_id: "",
      amount: 0,
      payment_method: "bank_transfer",
      reference_code: "",
      transaction_type: "subscription",
    },
    mode: "onChange",
  });

  const loadSubscriptions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`/api/subscriptions`, window.location.origin);
      url.searchParams.append("limit", "10");

      // KITA HAPUS parameter 'relations' agar backend tidak error 500 lagi

      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Tambahan safety: kalau backend error, jangan paksa baca JSON
      if (!res.ok) {
        console.error("API Error Status:", res.status);
        return [];
      }

      const json = await res.json();
      const list = parseResponseData(json);

      return list.map((item: any) => {
        // Kita coba cari kalau-kalau backend ternyata mengirimkan namanya pakai key lain
        const instName = item.institution?.name || item.institution_name;
        const planName = item.plan?.name || item.plan_name;

        let finalLabel = item.id; // Default kembali ke UUID kalau nama tidak ditemukan

        if (instName) {
          finalLabel = planName ? `${instName} - ${planName}` : instName;
        }

        return { label: finalLabel, value: item.id };
      });
    } catch (error) {
      console.error("Gagal load subscriptions:", error);
      return [];
    }
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const token = getSafeToken();
      if (!token) throw new Error("Sesi habis. Silakan login ulang.");

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;

      let payload: any;

      if (id) {
        payload = {
          payment_method: data.payment_method,
          reference_code: data.reference_code,
          paid_at: new Date().toISOString()
        };
      } else {
        payload = {
          ...data,
          amount: Number(data.amount),
        };
      }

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
        if (json.errors && typeof json.errors === 'object') {
          Object.keys(json.errors).forEach((fieldKey) => {
            const errorMsg = Array.isArray(json.errors[fieldKey])
              ? json.errors[fieldKey][0]
              : json.errors[fieldKey];
            form.setError(fieldKey as any, { type: "server", message: errorMsg });
          });
          throw new Error("Silakan periksa inputan yang berwarna merah.");
        }
        const errorMessage = json.message || json.error || `Gagal menyimpan (Status ${res.status})`;
        throw new Error(errorMessage);
      }

      toast.success(json.message || "Data Transaction berhasil disimpan!");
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
      let subId = "";
      let subLabel = "";

      // Tangkap data subscription dari defaultValues
      const subData = defaultValues.subscription || defaultValues.subscription_id;

      if (typeof subData === 'object' && subData !== null) {
        // Jika backend mengirimkan objek data yang lengkap
        subId = subData.id || defaultValues.subscription_id;

        const instName = subData.institution?.name || subData.institution_name;
        const planName = subData.plan?.name || subData.plan_name;

        if (instName) {
          subLabel = planName ? `${instName} - ${planName}` : instName;
        } else {
          subLabel = subId; // Fallback ke UUID jika nama tidak ada
        }
      } else {
        // Jika backend HANYA mengirimkan string UUID
        subId = subData;
        subLabel = subData;
      }

      form.reset({
        subscription_id: subId,
        amount: defaultValues.amount || 0,
        payment_method: defaultValues.payment_method || "bank_transfer",
        reference_code: defaultValues.reference_code || "",
        transaction_type: defaultValues.transaction_type || "subscription",
      });

      if (subId) {
        setSelectedSubscription({ label: subLabel, value: subId });
      }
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
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {id ? (isDetail ? `Detail ${title}` : `Edit ${title}`) : `Create ${title}`}
            </h1>
            <p className="text-sm text-zinc-400">
              {isDetail ? "" : `Input data transaksi pembayaran.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <FormField
                control={form.control}
                name="subscription_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subscription ID</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customSelectStyles}
                        isDisabled={isDetail || !!id}
                        cacheOptions
                        defaultOptions
                        loadOptions={loadSubscriptions}
                        value={selectedSubscription}
                        onChange={(option: any) => {
                          field.onChange(option?.value || "");
                          setSelectedSubscription(option);
                        }}
                        placeholder="Select Subscription..."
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
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (IDR)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isDetail || !!id}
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
                  name="reference_code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Code</FormLabel>
                      <FormControl>
                        <Input
                          disabled={isDetail}
                          placeholder="e.g. INV/2025/001"
                          {...field}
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
                  name="payment_method"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <FormControl>

                        <Select
                          styles={customSelectStyles}
                          isDisabled={isDetail}
                          options={paymentOptions}
                          value={paymentOptions.find(opt => opt.value === field.value)}
                          onChange={(option: any) => field.onChange(option?.value || "")}
                          placeholder="Select Payment..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="transaction_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Type</FormLabel>
                      <FormControl>

                        <Select
                          styles={customSelectStyles}
                          isDisabled={isDetail || !!id}
                          options={transactionOptions}
                          value={transactionOptions.find(opt => opt.value === field.value)}
                          onChange={(option: any) => field.onChange(option?.value || "")}
                          placeholder="Select Transaction..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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