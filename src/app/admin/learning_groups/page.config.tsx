import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Learning Group";
export const apiPath = "learning_groups";

export const breadcrumb = [{ name: "Learning Group", href: apiPath }];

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
    key: "code",
    title: "Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "type",
    title: "Type",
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
    key: "level",
    title: "Level",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "major",
    title: "Major",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "departement",
    title: "Department",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "academic_year",
    title: "Academic Year",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "is_active",
    title: "Is Active",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "deleted",
    title: "Deleted",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "institution_id",
    title: "Institution Id",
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
