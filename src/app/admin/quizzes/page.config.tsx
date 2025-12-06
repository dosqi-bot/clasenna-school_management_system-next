import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Quizes Management";
export const apiPath = "quizzes";

export const breadcrumb = [{ name: "Quizes Management", href: apiPath }];

export const pageRoute = {
  list: `/admin/${apiPath}`,
  add: `/admin/${apiPath}/add`,
  edit: (id: string) => `/admin/${apiPath}/${id}/edit`,
  details: (id: string) => `/admin/${apiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "title",
    title: "Title",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "description",
    title: "Description",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "start_time",
    title: "Start Time",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "end_time",
    title: "End Time",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "duration_minutes",
    title: "Duration Minutes",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "require_near_school",
    title: "Require Near School",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "created_at",
    title: "Created At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "update_at",
    title: "Update At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "quiz_questions",
    title: "Quiz Questions",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "max_cheating_warnings",
    title: "Max Cheatings Warnings",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "cheating_penalty_minutes",
    title: "Cheating Penalty Minutes",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "type",
    title: "Type",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "users.name.ilike",
    label: "Name",
    type: "text",
    placeholder: "Search by name",
  },
  {
    key: "email.ilike",
    label: "Email",
    type: "text",
    placeholder: "Search by email",
  },
  {
    key: "roles.name.ilike",
    label: "Role Name",
    type: "text",
    placeholder: "Search by role",
  },
  {
    key: "tenants.name.ilike",
    label: "Tenant Name",
    type: "text",
    placeholder: "Search by tenant",
  },
  {
    key: "created_at",
    label: "Created At",
    type: "date",
  },
];
