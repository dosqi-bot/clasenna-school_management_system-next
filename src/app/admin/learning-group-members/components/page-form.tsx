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

// --- CUSTOM STYLES SELECT (DARK PURPLE THEME) ---
const customStyles = {
  // 1. KOTAK INPUT UTAMA
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isDisabled ? "#18181b" : "#2e1065", // Background Ungu Gelap
    borderColor: state.isFocused ? "#a855f7" : "#581c87", // Border Ungu Neon saat fokus
    color: "white",
    borderRadius: "0.5rem",
    minHeight: "2.5rem",
    fontSize: "0.875rem",
    boxShadow: "none",
    "&:hover": {
      borderColor: "#a855f7",
    },
  }),
  // 2. MENU DROPDOWN
  menu: (base: any) => ({
    ...base,
    backgroundColor: "#2e1065", // Background Menu Ungu Gelap
    border: "1px solid #581c87",
    zIndex: 9999,
  }),
  // 3. ITEM PILIHAN
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isFocused ? "#5b21b6" : "#2e1065", // Hover jadi Ungu Sedang
    color: "white",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#7c3aed",
    },
  }),
  // 4. TEKS TERPILIH
  singleValue: (base: any) => ({
    ...base,
    color: "white",
  }),
  // 5. INPUT TEXT
  input: (base: any) => ({
    ...base,
    color: "white",
  }),
  // 6. PLACEHOLDER
  placeholder: (base: any) => ({
    ...base,
    color: "#c4b5fd", // Ungu muda pudar
  }),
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

  // 🛠️ HELPER PARSING DATA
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
      if (inputValue) url.searchParams.append("name.ilike", inputValue);

      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      const list = parseResponseData(json);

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

      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      const list = parseResponseData(json);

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
      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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
        throw new Error(json.message || json.error || `Gagal menyimpan (Status ${res.status})`);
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
      let groupId = "", userId = "";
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
      }

      if (defaultValues.user) {
        userId = defaultValues.user.id;
        setSelectedUser({ label: `${defaultValues.user.name}`, value: userId });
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
      <header className="flex h-16 items-center gap-2 px-4 border-b border-zinc-800">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4 bg-zinc-700" />
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumb?.map((item, index) => (
              <div key={index} className="flex items-center">
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href={item.href} className="text-zinc-400 hover:text-white">
                    {item.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {index + 1 !== breadcrumb.length && (
                  <BreadcrumbSeparator className="hidden md:block ml-1 text-zinc-600" />
                )}
              </div>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <main className="w-full px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {id ? (isDetail ? `Detail ${title}` : `Edit ${title}`) : `Add Member`}
            </h1>
            <p className="text-sm text-zinc-400">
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
                    <FormLabel className="text-zinc-200">Learning Group</FormLabel>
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
                    <FormLabel className="text-zinc-200">User (Member)</FormLabel>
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
                    <FormLabel className="text-zinc-200">Role in Group</FormLabel>
                    <FormControl>
                      <select
                        // Style Dark Mode untuk Select Biasa
                        className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={isDetail}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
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
                  className="border-zinc-700 bg-transparent text-white hover:bg-zinc-800 hover:text-white"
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