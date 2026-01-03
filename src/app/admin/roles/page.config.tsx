import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Role Management";
export const apiPath = "/api/roles";
export const permissionApiPath = "/api/permissions"; // Path untuk ambil master data
const uiPath = "/admin/roles";

export const breadcrumb = [{ name: "Roles", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "name",
    title: "Role Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "description",
    title: "Description",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left text-xs text-gray-500 truncate max-w-xs",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "name.ilike",
    label: "Name",
    type: "text",
    placeholder: "Search role name",
  },
];