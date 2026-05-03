import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Quiz Session";
export const apiPath = "/api/quiz-sessions";
const uiPath = "/admin/quiz-sessions";

export const breadcrumb = [{ name: "Quiz Sessions", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: "#",
  edit: (id: string) => `${uiPath}/${id}`,
  details: (id: string) => `${uiPath}/${id}`,
};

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
    key: "user_name",
    title: "Student Name",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left font-medium",
    formatter: (_val: any, row: any) => row.user_name || "-",
  },
  {
    key: "quiz_title",
    title: "Quiz Title",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left text-xs",
    formatter: (_val: any, row: any) => row.quiz_title || "-",
  },
  {
    key: "start_time",
    title: "Started At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
  {
    key: "end_time",
    title: "Ended At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
  {
    key: "score",
    title: "Score",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left font-bold",
    formatter: (val: number) => val !== undefined && val !== null ? val : "-",
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
    formatter: (value: string) => {
      let color = "bg-gray-100 text-gray-800";
      if (value === "submitted") color = "bg-green-50 text-green-500";
      if (value === "inactive") color = "bg-red-50 text-red-500";
      if (value === "expired") color = "bg-yellow-50 text-yellow-500";
      if (!value) return "-";
      return <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },
];

export const filterFields: FilterField[] = [
  {
    key: "created_at.gte",
    label: "Start Date",
    type: "date",
  },
];

export const exportConfig = {
  title: "Quiz Sessions",
  filename: "quiz_sessions_export",
  models: "quiz_sessions",
  limit: 1000,
  pageSize: 1000,
  column: [

    {
      key: "users.name",
      label: "Student Name",
      table: "users",
      foreignKey: "user_id",
      alias: "user"
    },

    {
      key: "quizzes.title",
      label: "Quiz Title",
      table: "quizzes",
      foreignKey: "quiz_id",
      alias: "quiz"
    },

    {
      key: "status",
      label: "Status",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "score",
      label: "Final Score",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "cheating_count",
      label: "Cheating Count",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "start_time",
      label: "Start Time",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "end_time",
      label: "End Time",
      table: "",
      foreignKey: "",
      alias: ""
    },
    {
      key: "device_info",
      label: "Device Info",
      table: "",
      foreignKey: "",
      alias: ""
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