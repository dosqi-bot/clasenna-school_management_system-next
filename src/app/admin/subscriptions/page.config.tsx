import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Subscription Management";
export const apiPath = "/api/subscriptions"; // API Route Next.js
const uiPath = "/admin/subscriptions";       // URL Browser

export const breadcrumb = [{ name: "Subscription Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  // 1. KOLOM INSTITUTION (Relasi)
  {
    key: "institution_name", // Key virtual (tidak harus sama dengan db)
    title: "Institution",
    type: "text",
    sortable: false, // Sort false karena data nested
    textClassName: "mx-3 text-left font-medium",
    // Formatter: Ambil nested object, jika kosong return "-"
    formatter: (_value: any, row: any) => row.institution?.name || "-",
  },
  // 2. KOLOM PLAN (Relasi)
  {
    key: "plan_name",
    title: "Plan Name",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (_value: any, row: any) => row.plan?.name || "-",
  },
  {
    key: "start_date",
    title: "Start Date",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
    // Formatter default date dari dynamic-table akan menangani ini,
    // tapi jika mau custom "-" saat null:
    formatter: (value: any) => value ? new Date(value).toLocaleDateString("id-ID") : "-",
  },
  {
    key: "end_date",
    title: "End Date",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
    formatter: (value: any) => value ? new Date(value).toLocaleDateString("id-ID") : "-",
  },
  {
    key: "status",
    title: "Status",
    type: "html",
    sortable: true,
    textClassName: "text-left",
    formatter: (value: string) => {
      // Logic Warna Badge
      let color = "bg-gray-100 text-gray-800";
      if (value === "active") color = "bg-green-100 text-green-800";
      if (value === "inactive") color = "bg-red-100 text-red-800";
      if (value === "expired") color = "bg-yellow-100 text-yellow-800";

      // Tampilkan "-" jika value kosong
      if (!value) return "-";

      return <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },
  {
    key: "is_renewal",
    title: "Renewal",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-center",
    formatter: (value: boolean) => (value ? "Yes" : "No"),
  },
];

export const filterFields: FilterField[] = [
  {
    key: "status",
    label: "Status",
    type: "text",
    placeholder: "Search status (active/expired)",
  },

];