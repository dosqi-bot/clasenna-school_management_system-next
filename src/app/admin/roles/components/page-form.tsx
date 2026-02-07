"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react"; // Combined React imports
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { pageRoute, apiPath, permissionApiPath } from "../page.config";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// --- SCHEMA ---
const permissionItemSchema = z.object({
  model: z.string(),
  action: z.string(),
});

const formSchema = z.object({
  name: z.string().min(1, "Role Name is required"),
  description: z.string().max(255, "Max 255 characters").optional(),
  permissions: z.array(permissionItemSchema).min(1, "At least one permission must be selected"),
});

// Tipe Master Data
type MasterPermissionGroup = {
  title: string;
  permissions: { model: string; action: string }[];
};

export interface Props {
  id?: string;
  defaultValues?: any;
  redirect?: string;
  isDetail?: boolean;
  breadcrumb?: PageBreadcrumb[];
}

export default function PageForm({ id, defaultValues, redirect, isDetail, breadcrumb }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [masterPermissions, setMasterPermissions] = useState<MasterPermissionGroup[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      permissions: [],
    },
  });

  // --- Fetch Master Permissions ---
  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const tokenRaw = localStorage.getItem("user_data");
        const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

        const res = await fetch(permissionApiPath, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.data) {
          setMasterPermissions(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch permissions", err);
      }
    };
    fetchPermissions();
  }, []);

  // --- Load Default Values ---
  useEffect(() => {
    if (defaultValues) {
      form.reset({
        name: defaultValues.name,
        description: defaultValues.description,
        permissions: defaultValues.permissions || [],
      });
    }
  }, [defaultValues, form]);

  // --- Helper Functions ---
  const isChecked = (model: string, action: string) => {
    const currentPermissions = form.getValues("permissions") || [];
    return currentPermissions.some((p) => p.model === model && p.action === action);
  };

  const handleTogglePermission = (model: string, action: string) => {
    if (isDetail) return;

    const currentPermissions = form.getValues("permissions") || [];
    const exists = currentPermissions.some((p) => p.model === model && p.action === action);

    let newPermissions;
    if (exists) {
      newPermissions = currentPermissions.filter((p) => !(p.model === model && p.action === action));
    } else {
      newPermissions = [...currentPermissions, { model, action }];
    }
    form.setValue("permissions", newPermissions, { shouldDirty: true, shouldValidate: true });
  };

  const handleToggleGroup = (group: MasterPermissionGroup) => {
    if (isDetail) return;

    const currentPermissions = form.getValues("permissions") || [];
    const allExist = group.permissions.every(p =>
      currentPermissions.some(cp => cp.model === p.model && cp.action === p.action)
    );

    let newPermissions = [...currentPermissions];

    if (allExist) {
      newPermissions = newPermissions.filter(cp =>
        !group.permissions.some(p => p.model === cp.model && p.action === cp.action)
      );
    } else {
      group.permissions.forEach(p => {
        if (!newPermissions.some(cp => cp.model === p.model && cp.action === p.action)) {
          newPermissions.push({ model: p.model, action: p.action });
        }
      });
    }
    form.setValue("permissions", newPermissions, { shouldDirty: true, shouldValidate: true });
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const tokenRaw = localStorage.getItem("user_data");
      const token = tokenRaw ? JSON.parse(tokenRaw).token : "";

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;
      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to save");

      toast.success("Role saved successfully!");
      router.push(redirect ?? pageRoute.list);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarInset>
      <header className="flex h-16 items-center gap-2 px-4 border-b border-zinc-800">
        <SidebarTrigger className="-ml-1" />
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
        <div className="max-w-5xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold text-white">
            {id ? (isDetail ? "Detail Role" : "Edit Role") : "Create Role"}
          </h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

              {/* 1. Basic Info Section - DIGANTI WARNA DARK */}
              <div className="space-y-4 border border-zinc-800 p-4 rounded-lg bg-zinc-900/50">
                <h3 className="font-semibold text-white mb-4">Role Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-zinc-200">Role Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={isDetail}
                          className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500 focus-visible:ring-purple-500"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-200">Description</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        disabled={isDetail}
                        className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500 focus-visible:ring-purple-500"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* 2. Permissions Grid - DIGANTI WARNA DARK */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">Permissions</h3>
                  {form.formState.errors.permissions && (
                    <span className="text-sm text-red-500 font-medium">{form.formState.errors.permissions.message}</span>
                  )}
                </div>

                {masterPermissions.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500">Loading permissions...</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {masterPermissions.map((group, idx) => (
                      // Card dibuat gelap (bg-zinc-900) dengan border gelap
                      <Card key={idx} className="shadow-sm border-zinc-800 bg-zinc-900">
                        <CardHeader className="pb-2 bg-zinc-950/50 border-b border-zinc-800">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-bold text-zinc-100">
                              {group.title}
                            </CardTitle>
                            {!isDetail && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                // Tombol Select All jadi Ungu
                                className="h-6 text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
                                onClick={() => handleToggleGroup(group)}
                              >
                                Select All
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="pt-4 grid grid-cols-2 gap-2">
                          {group.permissions.map((perm, pIdx) => (
                            <div key={pIdx} className="flex items-center space-x-2">
                              <Checkbox
                                id={`${group.title}-${perm.action}`}
                                checked={isChecked(perm.model, perm.action)}
                                onCheckedChange={() => handleTogglePermission(perm.model, perm.action)}
                                disabled={isDetail}
                                // Checkbox border dibuat senada
                                className="border-zinc-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                              />
                              <label
                                htmlFor={`${group.title}-${perm.action}`}
                                className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize cursor-pointer text-zinc-300"
                              >
                                {perm.action.replace(/-/g, ' ')}
                              </label>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(pageRoute.list)}
                  className="border-zinc-700 bg-transparent text-white hover:bg-zinc-800 hover:text-white"
                >
                  Back
                </Button>
                {!isDetail && (
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {loading ? <Loader2Icon className="animate-spin mr-2" /> : "Save Role"}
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