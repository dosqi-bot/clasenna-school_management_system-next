import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Institution Management";
export const apiPath = "/api/institutions";
const uiPath = "/admin/institutions";

export const breadcrumb = [{ name: "Institution Management", href: uiPath }];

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
    key: "address",
    title: "Address",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
    formatter: (val: string) => {
      if (!val) return "-";
      return val.length > 35 ? val.substring(0, 25) + "..." : val;
    },
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left capitalize",
    formatter: (value: string) => {
      let color = "bg-gray-100 text-gray-800";
      if (value === "active") color = "bg-green-50 text-green-500";
      if (value === "inactive") color = "bg-red-50 text-red-500";
      if (value === "expired") color = "bg-yellow-50 text-yellow-500";
      if (!value) return "-";
      return <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },
  {
    key: "latitude",
    title: "Latitude",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
  },
  {
    key: "longitude",
    title: "Longitude",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
  },
  {
    key: "radius_in_mater",
    title: "Radius (m)",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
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
    key: "name.ilike",
    label: "Name",
    type: "text",
    placeholder: "Search by name",
  },

  {
    key: "address.ilike",
    label: "Address",
    type: "text",
    placeholder: "Search by address",
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Active", value: "active" },
      { label: "Inactive", value: "inactive" },
    ],
    placeholder: "Select status",

  },
  {
    key: "created_at",
    label: "Created At",
    type: "date",
  },
];

export const exportConfig = {
  title: "Institutions",
  filename: "institutions",
  models: "institutions",
  limit: 1000,
  pageSize: 1000,
  "column": [
    {
      "key": "name",
      "label": "Institution Name",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "code",
      "label": "Code",
      "table": "",
      "foreignKey": "",
      "alias": ""
    },
    {
      "key": "subscriptions.status",
      "label": "Subscription Status",
      "table": "subscriptions",
      "foreignKey": "current_subscription_id",
      "alias": "subscription"
    },
    {
      "key": "subscriptions.start_date",
      "label": "Start Date",
      "table": "subscriptions",
      "foreignKey": "current_subscription_id",
      "alias": "subscription"
    },
    {
      "key": "subscriptions.end_date",
      "label": "End Date",
      "table": "subscriptions",
      "foreignKey": "current_subscription_id",
      "alias": "subscription"
    },
    {
      "key": "subscriptions.is_renewal",
      "label": "Is Renewal",
      "table": "subscriptions",
      "foreignKey": "current_subscription_id",
      "alias": "subscription"
    },
    {
      "key": "status",
      "label": "Institution Status",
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