import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Member Management";
export const apiPath = "/api/learning-group-members";
const uiPath = "/admin/learning-group-members";

export const breadcrumb = [{ name: "Members", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "learning_group_name",
    title: "Learning Group",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-mono text-xs",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "user_name",
    title: "User Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-mono text-xs",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "role_in_group",
    title: "Role",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
    formatter: (val: string) => {
      const color = val === 'instructor' ? 'text-blue-600 bg-blue-50' : 'text-green-600 bg-green-50';
      return <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{val}</span>
    }
  },
];

export const filterFields: FilterField[] = [
  {
    key: "role_in_group",
    label: "Role",
    type: "text",
    placeholder: "instructor / student",
  },
];