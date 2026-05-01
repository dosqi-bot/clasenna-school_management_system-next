"use client";

import { useForm, useFieldArray, Control } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, Fragment } from "react";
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
import { customSelectStyles, parseResponseData } from "@/lib/utils";
import Cookies from "js-cookie";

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

  quiz_questions: z.array(questionSchema),
});

function OptionsFieldArray({ nestIndex, control }: { nestIndex: number; control: Control<any> }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `quiz_questions.${nestIndex}.options`,
  });

  return (
    <div className="space-y-2 mt-4 ml-4 border-l-2 pl-4 border-border">
      <div className="flex justify-between items-center mb-3">
        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Options</label>
        <Button type="button" variant="ghost" size="sm" onClick={() => append({ label: "", value: "" })} className="h-7 text-xs">
          <Plus className="h-3 w-3 mr-1" /> Add Option
        </Button>
      </div>
      {fields.map((item, k) => (
        <div key={item.id} className="flex gap-2 items-center">
          <FormField
            control={control}
            name={`quiz_questions.${nestIndex}.options.${k}.label`}
            render={({ field }) => (
              <Input {...field} placeholder="A" className="w-16 text-center" />
            )}
          />
          <FormField
            control={control}
            name={`quiz_questions.${nestIndex}.options.${k}.value`}
            render={({ field }) => (
              <Input {...field} placeholder="Answer Value" className="flex-1" />
            )}
          />
          <Button type="button" variant="ghost" size="icon" onClick={() => remove(k)} className="hover:bg-destructive/10 h-9 w-9">
            <Trash2 className="h-4 w-4 text-destructive" />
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
        <h3 className="font-semibold">Quiz Questions</h3>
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
        <div key={field.id} className="border p-4 rounded-lg space-y-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                {index + 1}
              </span>
              <span className="font-medium text-sm">Question</span>
            </div>
            {!isDetail && (
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="hover:bg-destructive/10">
                <Trash2 className="h-4 w-4 text-destructive" />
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
                      <select {...field} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" disabled={isDetail}>
                        <option value="multiple_choice" className="bg-[#0f0a1e]">Multiple Choice</option>
                        <option value="essay" className="bg-[#0f0a1e]">Essay</option>
                        <option value="true_false" className="bg-[#0f0a1e]">True / False</option>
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
                      <Input type="number" {...field} placeholder="Points" disabled={isDetail} value={field.value ?? ""} onChange={e => field.onChange(e.target.value)} />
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
                <FormLabel className="text-xs text-muted-foreground">Correct Answer</FormLabel>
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

export interface Props {
  id?: string;
  defaultValues?: any;
  redirect?: string;
  isDetail?: boolean;
  breadcrumb?: PageBreadcrumb[];
}

export default function PageForm({ id, defaultValues, redirect, isDetail, breadcrumb }: Props) {
  const tenantId = Cookies.get("tenant");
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
      institution_id: tenantId || "",
      learning_group_id: "",
      quiz_questions: [],
    },
    mode: "onChange",
  });

  const loadInstitutions = async (inputValue: string) => {
    const token = getSafeToken();
    if (!token) return [];
    try {
      const url = new URL(`/api/institutions`, window.location.origin);
      url.searchParams.append("limit", "10");
      if (inputValue) url.searchParams.append("name.ilike", inputValue);
      const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      const list = parseResponseData(json);

      return list.map((item: any) => ({
        label: item.name,
        value: item.id,
      }));
    } catch (error) {
      console.error("❌ Gagal load institutions:", error);
      return [];
    }
  };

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
    if (!defaultValues) return;

    const instId =
      defaultValues.institution?.id ||
      (typeof defaultValues.institution_id === "object"
        ? defaultValues.institution_id.id
        : defaultValues.institution_id) ||
      "";

    const groupId =
      defaultValues.learning_group?.id ||
      (typeof defaultValues.learning_group_id === "object"
        ? defaultValues.learning_group_id.id
        : defaultValues.learning_group_id) ||
      "";

    form.reset({
      ...defaultValues,
      institution_id: instId,
      learning_group_id: groupId,
      start_time: defaultValues.start_time
        ? new Date(defaultValues.start_time).toISOString().slice(0, 16)
        : "",
      end_time: defaultValues.end_time
        ? new Date(defaultValues.end_time).toISOString().slice(0, 16)
        : "",
    });
  }, [defaultValues, form]);

  useEffect(() => {
    const init = async () => {
      if (!defaultValues) return;

      const instId =
        defaultValues.institution?.id ||
        defaultValues.institution_id;

      const groupId =
        defaultValues.learning_group?.id ||
        defaultValues.learning_group_id;

      if (instId) {
        const insts = await loadInstitutions("");
        const foundInst = insts.find((x) => x.value === instId);
        if (foundInst) setSelectedInst(foundInst);
      }

      if (groupId) {
        const groups = await loadGroups("");
        const foundGroup = groups.find((x) => x.value === groupId);
        if (foundGroup) setSelectedGroup(foundGroup);
      }
    };

    init();
  }, [defaultValues]);

  useEffect(() => {
    if (tenantId) {
      form.setValue("institution_id", tenantId);
    }
  }, [tenantId]);

  return (
    <SidebarInset>
      <header className="flex h-16 items-center gap-2 px-4 border-b">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4" />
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
                <h3 className="font-semibold">Basic Information</h3>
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
                        <select {...field} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" disabled={isDetail}>
                          <option value="quiz" className="bg-[#0f0a1e]">Quiz</option>
                          <option value="midterm" className="bg-[#0f0a1e]">Midterm</option>
                          <option value="final" className="bg-[#0f0a1e]">Final</option>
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
                  {!tenantId && (
                    <FormField
                      control={form.control}
                      name="institution_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Institution</FormLabel>
                          <FormControl>
                            <AsyncSelect
                              styles={customSelectStyles}
                              isDisabled={isDetail}
                              cacheOptions
                              defaultOptions
                              loadOptions={loadInstitutions}
                              value={selectedInst}
                              onChange={(opt: any) => {
                                field.onChange(opt?.value);
                                setSelectedInst(opt)
                              }}
                              placeholder="Search Institution..."
                              isClearable
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                  )}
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
                </div>
              </div>

              <div className="space-y-4 border p-4 rounded-lg">
                <h3 className="font-semibold">Time & Settings</h3>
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
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(redirect ?? pageRoute.list)}
                  className="border-[#581c87] bg-transparent text-white hover:bg-[#2e1065] hover:text-white"
                >
                  Back
                </Button>
                {!isDetail && <Button type="submit" disabled={loading}>{loading ? <Loader2Icon className="animate-spin mr-2" /> : "Save Quiz"}</Button>}
              </div>
            </form>
          </Form>
        </div>
      </main>
    </SidebarInset>
  );
}