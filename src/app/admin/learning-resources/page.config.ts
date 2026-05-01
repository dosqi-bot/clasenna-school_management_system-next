import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Learning Resource";

export const pageRoute = {
  list: "/admin/learning-resources",
  add: "/admin/learning-resources/add",
  edit: (id: string) => `/admin/learning-resources/${id}/edit`,
  detail: (id: string) => `/admin/learning-resources/${id}`,
  details: (id: string) => `/admin/learning-resources/${id}`,
};

export const apiPath = "/api/learning-resources";

export const breadcrumb = [
  { name: title, href: pageRoute.list },
];
export const filterFields: FilterField[] = [
  {
    key: "title.ilike",
    label: "Search Title",
    type: "text"
  },
  {
    key: "type",
    label: "Type",
    type: "text"
  }
];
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
    key: "title", title: "Title",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium"
  },
  {
    key: "type",
    title: "Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium"
  },
  {
    key: "file_url",
    title: "File/URL",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left truncate max-w-xs"
  },
];