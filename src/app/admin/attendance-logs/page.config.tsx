import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";
export const title = "Attendance Logs";
export const apiPath = "/api/attendance-logs";
const uiPath = "/admin/attendance-logs";

export const breadcrumb = [{ name: "Attendance Logs", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "user_name",
    title: "User",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left font-medium",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "qr_code",
    title: "QR Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-mono text-xs",
  },
  {
    key: "location",
    title: "Location",
    type: "html",
    sortable: false,
    textClassName: "mx-3 text-left text-xs",
    formatter: (_val: any, row: any) => (
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${row.latitude},${row.longitude}`}
        target="_blank"
        rel="noreferrer"
        className="text-blue-600 hover:underline flex items-center gap-1"
      >
        {row.location_lat}, {row.location_long}
      </a>
    ),
  },
  {
    key: "created_at",
    title: "Time",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs text-muted-foreground",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "qr_code",
    label: "Search QR Code",
    type: "text",
    placeholder: "Scan or type QR..."
  },
];