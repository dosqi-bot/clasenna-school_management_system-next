import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Institution Management";
export const apiPath = "institutions";

export const breadcrumb = [{ name: "Institution Management", href: apiPath }];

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
    key: "address",
    title: "Address",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "latitude",
    title: "Latitude",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "longitude",
    title: "Longitude",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "radius_in_mater",
    title: "Radius In Meter",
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
