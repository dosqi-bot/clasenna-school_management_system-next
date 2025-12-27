import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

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
    key: "user_id",
    title: "User ID",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-mono text-xs",
  },

  {
    key: "learning_group_id",
    title: "Group ID",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-mono text-xs",
  },
  {
    key: "role_in_group",
    title: "Role",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
    formatter: (val: string) => {
      const color = val === 'instructor' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 bg-gray-50';
      return <span className={`px-2 py-1 rounded-md text-xs font-medium ${color}`}>{val}</span>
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