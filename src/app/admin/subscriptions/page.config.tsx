import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Subscription Management";

// 1. API Path (Backend Proxy)
export const apiPath = "/api/subscriptions";

// 2. UI Path (Frontend URL)
const uiPath = "/admin/subscriptions";

export const breadcrumb = [{ name: "Subscription Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "start_date",
    title: "Start Date",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "end_date",
    title: "End Date",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "status",
    title: "Status",
    type: "html",
    sortable: true,
    textClassName: "text-left",
    formatter: (value: string) => {
      const color = value === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800";
      return <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>{value}</span>
    }
  },
  {
    key: "is_renewal",
    title: "Renewal",
    type: "text", // atau boolean jika table support
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  // Tambahkan kolom Institution Name / Plan Name jika backend join datanya
];

export const filterFields: FilterField[] = [
  {
    key: "status",
    label: "Status",
    type: "text",
    placeholder: "Search status",
  },
  // Tambahkan filter lain sesuai kebutuhan backend
];