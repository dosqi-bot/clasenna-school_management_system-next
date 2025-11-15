import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Subscription Management";
export const apiPath = "subscriptions";

export const breadcrumb = [{ name: "Subscription Management", href: apiPath }];

export const pageRoute = {
  list: `/admin/${apiPath}`,
  add: `/admin/${apiPath}/add`,
  edit: (id: string) => `/admin/${apiPath}/${id}/edit`,
  details: (id: string) => `/admin/${apiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "name",
    title: "Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "is_renewal",
    title: "Is Renewal",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "start_date",
    title: "Start Date",
    type: "date",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "end_date",
    title: "End Date",
    type: "date",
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
