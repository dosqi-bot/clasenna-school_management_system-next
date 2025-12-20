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

// --- CUSTOM STYLES SELECT ---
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

// --- SCHEMA ---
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
      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      const list = parseResponseData(json);

      return list.map((item: any) => {
        const label = item.institution?.name
          ? `${item.institution.name} - ${item.plan?.name || ''}`
          : item.id;

        return { label: label, value: item.id };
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
        // --- LOGIKA KHUSUS EDIT (SESUAI SWAGGER) ---
        // Swagger hanya minta: paid_at, payment_method, reference_code
        payload = {
          payment_method: data.payment_method,
          reference_code: data.reference_code,
          // Kita auto-generate paid_at ke "sekarang" karena form tidak punya inputnya
          // dan Swagger mewajibkannya.
          paid_at: new Date().toISOString()
        };
      } else {
        // --- LOGIKA CREATE (Kirim Semua) ---
        payload = {
          ...data,
          amount: Number(data.amount),
        };
      }

      console.log("🚀 SENDING PAYLOAD:", payload);

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      console.log("📥 SERVER RESPONSE:", json);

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

      if (defaultValues.subscription) {
        subId = defaultValues.subscription.id;
        subLabel = defaultValues.subscription.institution?.name
          ? `${defaultValues.subscription.institution.name} - ${defaultValues.subscription.plan?.name}`
          : subId;
      } else if (defaultValues.subscription_id) {
        subId = typeof defaultValues.subscription_id === 'object'
          ? defaultValues.subscription_id.id
          : defaultValues.subscription_id;
        subLabel = subId;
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
              {id
                ? isDetail
                  ? `Detail ${title}`
                  : `Edit ${title}`
                : `Create ${title}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isDetail ? "" : `Input data transaksi pembayaran.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              {/* Subscription ID (Searchable) - DISABLED SAAT EDIT */}
              <FormField
                control={form.control}
                name="subscription_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subscription ID</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customStyles}
                        isDisabled={isDetail || !!id} // Disabled jika mode edit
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
                {/* Amount - DISABLED SAAT EDIT */}
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (IDR)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          disabled={isDetail || !!id} // Disabled jika mode edit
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

                {/* Reference Code - BOLEH DIEDIT */}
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
                {/* Payment Method - BOLEH DIEDIT */}
                <FormField
                  control={form.control}
                  name="payment_method"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <FormControl>
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={isDetail}
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <option value="bank_transfer">Bank Transfer</option>
                          <option value="gateway">Gateway</option>
                          <option value="cash">Cash</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Transaction Type - DISABLED SAAT EDIT */}
                <FormField
                  control={form.control}
                  name="transaction_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Type</FormLabel>
                      <FormControl>
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={isDetail || !!id} // Disabled jika mode edit
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <option value="subscription">Subscription</option>
                          <option value="renewal">Renewal</option>
                          <option value="refund">Refund</option>
                        </select>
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