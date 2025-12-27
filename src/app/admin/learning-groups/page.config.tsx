import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Learning Group Management";
export const apiPath = "/api/learning-groups";
const uiPath = "/admin/learning-groups";

export const breadcrumb = [{ name: "Learning Groups", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "code",
    title: "Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
  },
  {
    key: "name",
    title: "Group Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "type",
    title: "Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
  },
  {
    key: "level",
    title: "Level",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-center",
  },
  {
    key: "institution_name", // Virtual key for display
    title: "Institution",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (_val: any, row: any) => row.institution?.name || "-",
  },
  {
    key: "is_active",
    title: "Active",
    type: "text",
    sortable: true,
    textClassName: "text-center",
    formatter: (val: boolean) => val ? "Yes" : "No",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "name.ilike",
    label: "Name",
    type: "text",
    placeholder: "Search name",
  },
  {
    key: "code.ilike",
    label: "Code",
    type: "text",
    placeholder: "Search code",
  },
];