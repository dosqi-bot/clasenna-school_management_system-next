import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Quiz Sessions";
export const apiPath = "quiz-sessions";

export const breadcrumb = [{ name: "Quiz Sessions", href: apiPath }];

export const pageRoute = {
  list: `/admin/${apiPath}`,
  add: `/admin/${apiPath}/add`,
  edit: (id: string) => `/admin/${apiPath}/${id}/edit`,
  details: (id: string) => `/admin/${apiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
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
    key: "cheating_count",
    title: "Cheating Count",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "cheating_logs",
    title: "Cheating Logs",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "answers",
    title: "Answers",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "score",
    title: "Score",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "device_info",
    title: "Device Info",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "created_at",
    title: "Created At",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "update_at",
    title: "Update At",
    type: "text",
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
