import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Attendance Logs";
export const apiPath = "attendance-logs";

export const breadcrumb = [{ name: "Attendance Logs", href: apiPath }];

export const pageRoute = {
  list: `/admin/${apiPath}`,
  add: `/admin/${apiPath}/add`,
  edit: (id: string) => `/admin/${apiPath}/${id}/edit`,
  details: (id: string) => `/admin/${apiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "scanned_at",
    title: "Scanned At",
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
    key: "expires_at",
    title: "Expires At",
    type: "date",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "location_lat",
    title: "Location At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "location_long",
    title: "Location Long",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "distance_from_tenant",
    title: "Distance From Tenant",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "barcode_id",
    title: "Barcode Id",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "user_id",
    title: "User Id",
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
