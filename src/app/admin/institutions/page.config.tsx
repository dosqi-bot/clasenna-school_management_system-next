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
    key: "email",
    title: "Email",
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
    key: "email.ilike",
    label: "Email",
    type: "text",
    placeholder: "Search by email",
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