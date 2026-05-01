"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription
} from "@/components/ui/form";
import Select from "react-select";
import AsyncSelect from "react-select/async";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { pageRoute, title, apiPath } from "../page.config";
import { customSelectStyles } from "@/lib/utils";

const formSchema = z.object({
    title: z.string().min(1, "Title is required"),
    learning_group_id: z.string().min(1, "Learning Group is required"),
    type: z.enum(["file", "video", "link"]),
    description: z.string().optional(),
    file_url: z.string().optional(),
    file: z.any().optional(), // File tidak wajib divalidasi string
});

const typeOptions = [
    { value: "file", label: "File Document" },
    { value: "video", label: "Video" },
    { value: "link", label: "External Link" },
];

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
    const [selectedGroup, setSelectedGroup] = useState<any>(null);

    const getSafeUserData = () => {
        if (typeof window === "undefined") return { token: "", userId: "" };
        try {
            const raw = localStorage.getItem("user_data");
            if (!raw) return { token: "", userId: "" };
            const data = JSON.parse(raw);
            const token = data.token || data.access_token || data.data?.token || "";
            const userId = data.user?.id || data.data?.user?.id || data.data?.id || data.id || "";
            return { token, userId };
        } catch {
            return { token: "", userId: "" };
        }
    };

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            learning_group_id: "",
            type: "file",
            description: "",
            file_url: "",
            file: undefined,
        },
        mode: "onChange",
    });
    const loadGroups = async (inputValue: string) => {
        const { token } = getSafeUserData();
        if (!token) return [];
        try {
            const url = new URL(`/api/learning-groups`, window.location.origin);
            url.searchParams.append("limit", "20");
            if (inputValue) url.searchParams.append("name.ilike", inputValue);

            const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
            const json = await res.json();
            const list = json.data?.data || json.data || json.results || [];

            return list.map((item: any) => ({
                label: `${item.name} (${item.code || '-'})`,
                value: item.id,
            }));
        } catch (error) {
            console.error("Gagal load groups:", error);
            return [];
        }
    };

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        setLoading(true);
        try {
            const { token, userId } = getSafeUserData();
            if (!token || !userId) throw new Error("Sesi tidak valid. Silakan login ulang.");

            const url = id ? `${apiPath}/${id}` : `${apiPath}`;
            const formData = new FormData();
            formData.append("title", data.title);
            formData.append("learning_group_id", data.learning_group_id);
            formData.append("type", data.type);
            formData.append("uploaded_user_id", userId); // Otomatis isi ID admin yang login

            if (data.description) formData.append("description", data.description);
            if (data.file_url) formData.append("file_url", data.file_url);
            if (data.file) formData.append("file", data.file); // Lampirkan file fisiknya

            const res = await fetch(url, {
                method: id ? "PUT" : "POST",
                body: formData, // Kirim form data
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const json = await res.json();
            if (!res.ok) throw new Error(json.message || json.error || `Gagal menyimpan`);

            toast.success(json.message || "Learning Resource berhasil disimpan!");
            router.replace(redirect ?? pageRoute.list);
        } catch (err: any) {
            console.error(err);
            toast.error("Gagal Menyimpan", { description: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!defaultValues) return;

        const lgId =
            defaultValues.learning_group?.id ||
            (typeof defaultValues.learning_group_id === "object"
                ? defaultValues.learning_group_id.id
                : defaultValues.learning_group_id) ||
            "";

        form.reset({
            title: defaultValues.title || "",
            learning_group_id: lgId,
            type: defaultValues.type || "file",
            description: defaultValues.description || "",
            file_url: defaultValues.file_url || "",
        });
    }, [defaultValues, form]);

    useEffect(() => {
        const init = async () => {
            if (!defaultValues) return;

            const lgId =
                defaultValues.learning_group?.id ||
                defaultValues.learning_group_id;

            if (lgId) {
                const options = await loadGroups("");
                const found = options.find((opt: any) => opt.value === lgId);
                if (found) setSelectedGroup(found);
            }
        };

        init();
    }, [defaultValues]);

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
                            {isDetail ? "" : `Tambahkan materi atau resource baru.`}
                        </p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title <span className="text-red-500">*</span></FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isDetail}
                                            placeholder="Title"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="learning_group_id" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Learning Group <span className="text-red-500">*</span></FormLabel>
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
                                                placeholder="Search Group..."
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />

                                <FormField control={form.control} name="type" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Type</FormLabel>
                                        <FormControl>
                                            <Select
                                                styles={customSelectStyles}
                                                isDisabled={isDetail}
                                                options={typeOptions}
                                                value={typeOptions.find(opt => opt.value === field.value)}
                                                onChange={(option: any) => field.onChange(option?.value || "")}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>

                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            disabled={isDetail}
                                            className="min-h-[100px]"
                                            placeholder="Description"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="file_url" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>File URL (Optional)</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isDetail}
                                                placeholder="https://youtube.com/..."
                                            />
                                        </FormControl>
                                        <FormDescription className="text-xs text-[#c4b5fd]">Isi jika tipe adalah Video/Link</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )} />

                                <FormField control={form.control} name="file" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Upload File (Optional)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="file"
                                                disabled={isDetail}
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    field.onChange(file);
                                                }}
                                                className="file:text-white file:bg-purple-600 file:border-0 file:rounded-md file:mr-4 file:ml-[-8px] file:px-4 cursor-pointer"
                                            />
                                        </FormControl>
                                        <FormDescription className="text-xs text-[#c4b5fd]">Isi jika tipe adalah File (PDF, Docs, dll)</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )} />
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
                                <Button type="submit" disabled={loading} hidden={isDetail} className="bg-purple-600 hover:bg-purple-700 text-white">
                                    {loading ? <><Loader2Icon className="animate-spin mr-2 h-4 w-4" /> Loading...</> : "Save"}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </main>
        </SidebarInset>
    );
}