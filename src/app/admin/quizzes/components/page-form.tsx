"use client";

import { useForm, useFieldArray, Control } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react"; // ⚠️ Tambahkan Fragment
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Loader2Icon, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { PageBreadcrumb } from "@/components/dynamic-page";
import { pageRoute, apiPath } from "../page.config";
import AsyncSelect from "react-select/async";

// --- CUSTOM STYLES ---
const customStyles = {
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isDisabled ? "#f4f4f5" : "white",
    borderColor: "#e4e4e7",
    boxShadow: "none",
    "&:hover": { borderColor: "#e4e4e7" },
    borderRadius: "0.5rem",
    minHeight: "2.5rem",
    fontSize: "0.875rem",
  }),
  menu: (base: any) => ({ ...base, zIndex: 9999 }),
};

// --- SCHEMA ---
const optionSchema = z.object({
  label: z.string().min(1, "Label is required"),
  value: z.string().min(1, "Value is required"),
});

const questionSchema = z.object({
  question_text: z.string().min(1, "Question text required"),
  type: z.string(),
  points: z.coerce.number().min(0),
  correct_answer: z.string().min(1, "Correct answer required"),
  options: z.array(optionSchema),
});

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  type: z.string().min(1),
  start_time: z.string().min(1, "Start time required"),
  end_time: z.string().min(1, "End time required"),
  duration_minutes: z.coerce.number().min(1),
  cheating_penalty_minutes: z.coerce.number().min(0),
  max_cheating_warnings: z.coerce.number().min(0),

  institution_id: z.string().min(1, "Institution required"),
  learning_group_id: z.string().min(1, "Learning Group required"),

  // Nested Array
  quiz_questions: z.array(questionSchema),
});

// --- HELPER COMPONENTS ---

function OptionsFieldArray({ nestIndex, control }: { nestIndex: number; control: Control<any> }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `quiz_questions.${nestIndex}.options`,
  });

  return (
    <div className="space-y-2 mt-2 ml-4 border-l-2 pl-4 border-gray-100">
      <div className="flex justify-between items-center">
        <label className="text-xs font-semibold text-muted-foreground uppercase">Options</label>
        <Button type="button" variant="ghost" size="sm" onClick={() => append({ label: "", value: "" })}>
          <Plus className="h-3 w-3 mr-1" /> Add Option
        </Button>
      </div>
      {fields.map((item, k) => (
        <div key={item.id} className="flex gap-2 items-center">
          <FormField
            control={control}
            name={`quiz_questions.${nestIndex}.options.${k}.label`}
            render={({ field }) => (
              <Input {...field} placeholder="Label (e.g. A)" className="w-20" />
            )}
          />
          <FormField
            control={control}
            name={`quiz_questions.${nestIndex}.options.${k}.value`}
            render={({ field }) => (
              <Input {...field} placeholder="Answer Value" className="flex-1" />
            )}
          />
          <Button type="button" variant="ghost" size="icon" onClick={() => remove(k)}>
            <Trash2 className="h-3 w-3 text-red-500" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function QuestionsSection({ form, isDetail }: { form: any, isDetail?: boolean }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "quiz_questions",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Quiz Questions</h3>
        {!isDetail && (
          <Button type="button" onClick={() => append({
            question_text: "",
            type: "multiple_choice",
            points: 10,
            correct_answer: "",
            options: [{ label: "A", value: "" }, { label: "B", value: "" }]
          })}>
            <Plus className="mr-2 h-4 w-4" /> Add Question
          </Button>
        )}
      </div>

      {fields.map((field, index) => (
        <div key={field.id} className="border p-4 rounded-lg bg-gray-50 space-y-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                {index + 1}
              </span>
              <span className="font-medium text-sm">Question</span>
            </div>
            {!isDetail && (
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            )}
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-3">
              <FormField
                control={form.control}
                name={`quiz_questions.${index}.question_text`}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea {...field} placeholder="Write the question here..." disabled={isDetail} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-3">
              <FormField
                control={form.control}
                name={`quiz_questions.${index}.type`}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <select {...field} className="w-full border rounded h-9 px-2 text-sm" disabled={isDetail}>
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="essay">Essay</option>
                        <option value="true_false">True / False</option>
                      </select>
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`quiz_questions.${index}.points`}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input type="number" {...field} placeholder="Points" disabled={isDetail}
                        value={field.value ?? ""} onChange={e => field.onChange(e.target.value)} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          <FormField
            control={form.control}
            name={`quiz_questions.${index}.correct_answer`}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input {...field} placeholder="Correct Answer (Exact Value)" disabled={isDetail} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <OptionsFieldArray nestIndex={index} control={form.control} />
        </div>
      ))}
    </div>
  );
}

// --- MAIN COMPONENT ---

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
  const [selectedInst, setSelectedInst] = useState<any>(null);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);

  const getSafeToken = () => {
    if (typeof window === "undefined") return "";
    try {
      const raw = localStorage.getItem("user_data");
      if (!raw) return "";
      return JSON.parse(raw).token || "";
    } catch { return ""; }
  };

  const getUserId = () => {
    if (typeof window === "undefined") return "";
    try {
      const raw = localStorage.getItem("user_data");
      if (!raw) return "";
      return JSON.parse(raw).id || "";
    } catch { return ""; }
  };

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "quiz",
      start_time: "",
      end_time: "",
      duration_minutes: 60,
      cheating_penalty_minutes: 0,
      max_cheating_warnings: 3,
      institution_id: "",
      learning_group_id: "",
      quiz_questions: [],
    },
    mode: "onChange",
  });

  const parseResponseData = (json: any): any[] => {
    if (!json) return [];
    if (Array.isArray(json)) return json;
    if (json.data && Array.isArray(json.data)) return json.data;
    return [];
  };

  const loadInstitutions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];
    try {
      const url = new URL(`/api/institutions`, window.location.origin);
      url.searchParams.append("limit", "10");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);
      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      return parseResponseData(await res.json()).map((item: any) => ({ label: item.name, value: item.id }));
    } catch { return []; }
  };

  const loadGroups = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];
    try {
      const url = new URL(`/api/learning-groups`, window.location.origin);
      url.searchParams.append("limit", "10");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);
      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      return parseResponseData(await res.json()).map((item: any) => ({ label: `${item.name} (${item.code})`, value: item.id }));
    } catch { return []; }
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const token = getSafeToken();
      if (!token) throw new Error("Sesi habis.");

      const url = id ? `${apiPath}/${id}` : `${apiPath}`;

      const payload = {
        ...data,
        start_time: new Date(data.start_time).toISOString(),
        end_time: new Date(data.end_time).toISOString(),
        created_user_id: !id ? getUserId() : undefined,
      };

      console.log("🚀 Payload:", payload);

      const res = await fetch(url, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) {
        if (json.errors) {
          Object.keys(json.errors).forEach((key) => {
            form.setError(key as any, { type: "server", message: json.errors[key] });
          });
          throw new Error("Validasi gagal.");
        }
        throw new Error(json.message || "Gagal menyimpan.");
      }

      toast.success("Quiz saved!");
      router.replace(redirect ?? pageRoute.list);
    } catch (err: any) {
      toast.error("Error", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (defaultValues) {
      let instId = "", instLabel = "";
      let groupId = "", groupLabel = "";

      if (defaultValues.institution) {
        instId = defaultValues.institution.id; instLabel = defaultValues.institution.name;
      } else if (defaultValues.institution_id) instId = defaultValues.institution_id;

      if (defaultValues.learning_group) {
        groupId = defaultValues.learning_group.id; groupLabel = defaultValues.learning_group.name;
      } else if (defaultValues.learning_group_id) groupId = defaultValues.learning_group_id;

      form.reset({
        ...defaultValues,
        institution_id: instId,
        learning_group_id: groupId,
        start_time: defaultValues.start_time ? new Date(defaultValues.start_time).toISOString().slice(0, 16) : "",
        end_time: defaultValues.end_time ? new Date(defaultValues.end_time).toISOString().slice(0, 16) : "",
      });

      if (instId) setSelectedInst({ label: instLabel || instId, value: instId });
      if (groupId) setSelectedGroup({ label: groupLabel || groupId, value: groupId });
    }
  }, [defaultValues, form]);

  return (
    <SidebarInset>
      <header className="flex h-16 items-center gap-2 px-4 border-b">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4" />
        {/* 🛠️ PERBAIKAN: Gunakan Fragment untuk menghindari Nesting li > li */}
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumb?.map((item, i) => (
              <Fragment key={i}>
                <BreadcrumbItem>
                  <BreadcrumbLink href={item.href}>{item.name}</BreadcrumbLink>
                </BreadcrumbItem>
                {i < breadcrumb.length - 1 && <BreadcrumbSeparator />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <main className="w-full px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold">{id ? (isDetail ? "Detail Quiz" : "Edit Quiz") : "Create Quiz"}</h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

              <div className="space-y-4 border p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl><Input {...field} disabled={isDetail} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <FormControl>
                        <select {...field} className="w-full border rounded-md h-10 px-3" disabled={isDetail}>
                          <option value="quiz">Quiz</option>
                          <option value="midterm">Midterm</option>
                          <option value="final">Final</option>
                        </select>
                      </FormControl>
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Textarea {...field} disabled={isDetail} /></FormControl>
                  </FormItem>
                )} />

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="institution_id" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institution</FormLabel>
                      <FormControl>
                        <AsyncSelect styles={customStyles} isDisabled={isDetail} defaultOptions loadOptions={loadInstitutions} value={selectedInst} onChange={(opt: any) => { field.onChange(opt?.value); setSelectedInst(opt) }} placeholder="Select..." isClearable />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="learning_group_id" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Learning Group</FormLabel>
                      <FormControl>
                        <AsyncSelect styles={customStyles} isDisabled={isDetail} defaultOptions loadOptions={loadGroups} value={selectedGroup} onChange={(opt: any) => { field.onChange(opt?.value); setSelectedGroup(opt) }} placeholder="Select..." isClearable />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="space-y-4 border p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900">Time & Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="start_time" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl><Input type="datetime-local" {...field} disabled={isDetail} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="end_time" render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl><Input type="datetime-local" {...field} disabled={isDetail} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <FormField control={form.control} name="duration_minutes" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (Min)</FormLabel>
                      <FormControl><Input type="number" {...field} disabled={isDetail} value={field.value as number ?? ""} onChange={e => field.onChange(e.target.value)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="max_cheating_warnings" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Warnings</FormLabel>
                      <FormControl><Input type="number" {...field} disabled={isDetail} value={field.value as number ?? ""} onChange={e => field.onChange(e.target.value)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="cheating_penalty_minutes" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Penalty (Min)</FormLabel>
                      <FormControl><Input type="number" {...field} disabled={isDetail} value={field.value as number ?? ""} onChange={e => field.onChange(e.target.value)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <QuestionsSection form={form} isDetail={isDetail} />

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => router.push(pageRoute.list)}>Back</Button>
                {!isDetail && <Button type="submit" disabled={loading}>{loading ? <Loader2Icon className="animate-spin mr-2" /> : "Save Quiz"}</Button>}
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}