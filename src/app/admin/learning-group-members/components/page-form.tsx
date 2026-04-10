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
import Select from "react-select";
import { customSelectStyles } from "@/lib/utils";

const formSchema = z.object({
  learning_group_id: z.string().min(1, "Learning Group is required"),
  user_id: z.string().min(1, "User is required"),
  role_in_group: z.string().min(1, "Role is required"),
});

const roleOptions = [
  { value: "student", label: "Student" },
  { value: "instructor", label: "Instructor" },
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
                    <FormLabel>Learning Group</FormLabel>
                    <FormControl>
                      <AsyncSelect
                        styles={customSelectStyles}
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
                        styles={customSelectStyles}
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

              <FormField
                control={form.control}
                name="role_in_group"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role in Group</FormLabel>
                    <FormControl>
                      <Select
                        styles={customSelectStyles}
                        isDisabled={isDetail}
                        options={roleOptions}
                        value={roleOptions.find(opt => opt.value === field.value)}
                        onChange={(option: any) => field.onChange(option?.value || "")}
                        placeholder="Select Role..."
                      />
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