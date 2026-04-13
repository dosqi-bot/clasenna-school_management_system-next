import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "User Management";


export const apiPath = "/api/users";


const uiPath = "/admin/users";

export const breadcrumb = [{ name: "User Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,

  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "name",
    title: "Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "email",
    title: "Email",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "role_name",
    title: "Role Name",
    type: "text",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: false,
    textClassName: "text-left",
    formatter: (value: string) => {
      let color = "bg-gray-100 text-gray-800";
      if (value === "active") color = "bg-green-50 text-green-500";
      if (value === "inactive") color = "bg-red-50 text-red-500";
      if (value === "expired") color = "bg-yellow-50 text-yellow-500";
      if (!value) return "-";
      return <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },
  {
    key: "created_at",
    title: "Created At",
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
    key: "status.name.ilike",
    label: "Status",
    type: "text",
    placeholder: "Search by tenant",
  },
  {
    key: "created_at",
    label: "Created At",
    type: "date",
  },
];