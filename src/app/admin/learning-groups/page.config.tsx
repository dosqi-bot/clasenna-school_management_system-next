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
    key: "is_active",
    title: "Active",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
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

export const exportConfig = {
  title: "Learning Groups",
  filename: "learning_groups",
  models: "learning_groups",
  limit: 1000,
  pageSize: 1000,
  "column": [
    {
      "key": "name",
      "label": "Institution Name",
      "table": "institutions",
      "foreignKey": "institution_id",
      "alias": "institution"
    },
    {
      "key": "code",
      "label": "Code",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "name",
      "label": "Group Name",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "type",
      "label": "Type",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "level",
      "label": "Level",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "major",
      "label": "Major",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "department",
      "label": "Department",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "academic_year",
      "label": "Academic Year",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "is_active",
      "label": "Active",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "created_at",
      "label": "Created At",
      "table": "",
      "foreignKey": "",
      "alias": ""
    }

  ],

};