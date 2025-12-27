"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  learning_group_id: z.string().min(1, "Learning Group is required"),
  user_id: z.string().min(1, "User is required"),
  role_in_group: z.string().min(1, "Role is required"),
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

  // State untuk label Select (Agar saat edit muncul namanya)
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);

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

  // 🛠️ HELPER PARSING DATA (Lebih Robust)
  const parseResponseData = (json: any): any[] => {
    if (!json) return [];
    if (Array.isArray(json)) return json;
    if (json.data && Array.isArray(json.data)) return json.data;
    if (json.data?.data && Array.isArray(json.data.data)) return json.data.data; // Nested paginated
    if (json.results && Array.isArray(json.results)) return json.results;
    return [];
  };

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      learning_group_id: "",
      user_id: "",
      role_in_group: "student",
    },
    mode: "onChange",
  });

  // --- 1. LOAD LEARNING GROUPS ---
  const loadGroups = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`/api/learning-groups`, window.location.origin);
      url.searchParams.append("limit", "20");
      // Filter by name jika user mengetik
      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      console.log("📦 Groups API Response:", json); // Cek Console Browser!

      const list = parseResponseData(json);
      console.log("✅ Parsed Groups:", list);

      return list.map((item: any) => ({
        label: `${item.name} (${item.code || '-'})`,
        value: item.id,
      }));
    } catch (error) {
      console.error("❌ Gagal load groups:", error);
      return [];
    }
  };

  // --- 2. LOAD USERS ---
  const loadUsers = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];

    try {
      const url = new URL(`/api/users`, window.location.origin);
      url.searchParams.append("limit", "20");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      console.log("📦 Users API Response:", json); // Cek Console Browser!

      const list = parseResponseData(json);
      console.log("✅ Parsed Users:", list);

      return list.map((item: any) => ({
        label: `${item.name} - ${item.email}`,
        value: item.id,
      }));
    } catch (error) {
      console.error("❌ Gagal load users:", error);
      return [];
    }
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const token = getSafeToken();
      if (!token) throw new Error("Sesi habis. Silakan login ulang.");

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;

      console.log("🚀 SENDING PAYLOAD:", data);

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

      toast.success(json.message || "Member berhasil disimpan!");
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
      // Setup default values for Selects
      let groupId = "";
      let userId = "";

      // Handle Group
      if (defaultValues.learning_group) {
        groupId = defaultValues.learning_group.id;
        setSelectedGroup({
          label: `${defaultValues.learning_group.name} (${defaultValues.learning_group.code})`,
          value: groupId
        });
      } else if (defaultValues.learning_group_id) {
        groupId = typeof defaultValues.learning_group_id === 'object'
          ? defaultValues.learning_group_id.id
          : defaultValues.learning_group_id;
        // Jika cuma ID, kita tidak set label dulu (biarkan kosong atau fetch manual jika perlu)
      }

      // Handle User
      if (defaultValues.user) {
        userId = defaultValues.user.id;
        setSelectedUser({
          label: `${defaultValues.user.name}`,
          value: userId
        });
      } else if (defaultValues.user_id) {
        userId = typeof defaultValues.user_id === 'object'
          ? defaultValues.user_id.id
          : defaultValues.user_id;
      }

      form.reset({
        learning_group_id: groupId,
        user_id: userId,
        role_in_group: defaultValues.role_in_group || "student",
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
                : `Add Member`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isDetail ? "" : `Tambahkan siswa atau instruktur ke dalam kelas.`}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              {/* SELECT GROUP (ASYNC) */}
              <FormField
                control={form.control}
                name="learning_group_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Group</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customStyles}
                        isDisabled={isDetail}
                        cacheOptions
                        defaultOptions
                        loadOptions={loadGroups}
                        value={selectedGroup}
                        onChange={(option: any) => {
                          field.onChange(option?.value || "");
                          setSelectedGroup(option);
                        }}
                        placeholder="Search Learning Group..."
                        isClearable
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* SELECT USER (ASYNC) */}
              <FormField
                control={form.control}
                name="user_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User (Member)</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customStyles}
                        isDisabled={isDetail}
                        cacheOptions
                        defaultOptions
                        loadOptions={loadUsers}
                        value={selectedUser}
                        onChange={(option: any) => {
                          field.onChange(option?.value || "");
                          setSelectedUser(option);
                        }}
                        placeholder="Search User..."
                        isClearable
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* ROLE (STATIC ENUM) */}
              <FormField
                control={form.control}
                name="role_in_group"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role in Group</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={isDetail}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {/* PASTIKAN VALUE INI SAMA DENGAN SWAGGER */}
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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