import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Barcode Management";
export const apiPath = "/api/barcodes";
const uiPath = "/admin/barcodes";

export const breadcrumb = [{ name: "Barcodes", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "type",
    title: "Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left uppercase font-bold text-xs",
    formatter: (val: string) => {
      const color = val === "attendance" ? "text-blue-600 bg-blue-50" : "text-purple-600 bg-purple-50";
      return <span className={`px-2 py-1 rounded ${color}`}>{toTitleCase(val) || "-"}</span>;
    }
  },

  {
    key: "code",
    title: "Code",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (val: any) => toTitleCase(val) || "-",
  },

  {
    key: "learning_group_name",
    title: "Learning Group",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (val: any) => toTitleCase(val) || "-",
  },
  {
    key: "start_time",
    title: "Start Time",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
  {
    key: "expires_at",
    title: "Expires At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
  {
    key: "late_tolerance_minutes",
    title: "Tolerance (Min)",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-center",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "type",
    label: "Type",
    type: "select",
    options: [
      { label: "Attendance", value: "attendance" },
      { label: "Quiz", value: "quiz" }
    ]
  },
];