import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";
import { fa, tr } from "zod/v4/locales";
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
    key: "learning_group_name",
    title: "Learning Group",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "user_name",
    title: "User",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "qr_type",
    title: "QR Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
    formatter: (value: string) => {
      let color = "bg-gray-100 text-gray-800";
      if (value === "attendance") color = "bg-blue-50 text-blue-500";
      if (value === "quiz") color = "bg-red-50 text-red-500";
      if (!value) return "-";
      return <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },
  {
    key: "qr_code",
    title: "QR Code",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left font-mono text-xs",
  },
  {
    key: "location",
    title: "Location",
    type: "html",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (_val: any, row: any) => (
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${row.location_lat},${row.location_long}`}
        target="_blank"
        rel="noreferrer"
        className="text-blue-600 hover:underline flex items-center gap-1"
      >
        {row.location_lat}, {row.location_long}
      </a>
    ),
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
    formatter: (value: string) => {
      let color = "bg-gray-100 text-gray-800";
      if (value === "ontime") color = "bg-green-50 text-green-500";
      if (value === "absent") color = "bg-red-50 text-red-500";
      if (value === "late") color = "bg-yellow-50 text-yellow-500";
      if (!value) return "-";
      return <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },
  {
    key: "created_at",
    title: "Time",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-muted-foreground",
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

export const exportConfig = {
  title: "Attendance Logs",
  filename: "attendance_logs_export",
  models: "attendance_logs",
  limit: 1000,
  pageSize: 1000,
  column: [

    {
      key: "users.name",
      label: "User/Student Name",
      table: "users",
      foreignKey: "user_id",
      alias: "user"
    },

    {
      key: "status",
      label: "Status",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "scanned_at",
      label: "Scanned At",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "location_lat",
      label: "Latitude",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "location_long",
      label: "Longitude",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "distance_from_institution",
      label: "Distance from Institution",
      table: "",
      foreignKey: "",
      alias: ""
    },

    {
      key: "qrs.code",
      label: "QR Code Data",
      table: "qrs",
      foreignKey: "qr_id",
      alias: "qr"
    },
    {
      key: "created_at",
      label: "Created At",
      table: "",
      foreignKey: "",
      alias: ""
    }
  ]
};