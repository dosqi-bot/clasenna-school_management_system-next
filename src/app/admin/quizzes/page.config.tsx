import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Quiz Monitoring"; // Ubah judul agar sesuai konteks
export const apiPath = "/api/quizzes";
const uiPath = "/admin/quizzes";

export const breadcrumb = [{ name: "Quizzes", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  // Kita hilangkan route add/edit karena tidak dipakai
  add: "#",
  edit: (id: string) => `${uiPath}/${id}`, // Redirect Edit ke Detail saja (safe guard)
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "title",
    title: "Quiz Title",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
  },
  {
    key: "type",
    title: "Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
    formatter: (val: string) => {
      // Styling Badge Type
      let color = "bg-gray-100 text-gray-800";
      if (val === 'midterm') color = "bg-purple-100 text-purple-800";
      if (val === 'final') color = "bg-red-100 text-red-800";
      if (val === 'quiz') color = "bg-blue-100 text-blue-800";

      return <span className={`px-2 py-1 rounded-md text-xs font-medium ${color}`}>{val}</span>;
    }
  },
  {
    key: "institution_name", // Virtual Key (backend harus kirim relasi)
    title: "Institution",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left text-xs",
    formatter: (_val: any, row: any) => row.institution?.name || "-",
  },
  {
    key: "learning_group_name", // Virtual Key
    title: "Class / Group",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left text-xs",
    formatter: (_val: any, row: any) => row.learning_group?.name || "-",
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
    key: "duration_minutes",
    title: "Duration",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-center",
    formatter: (val: number) => `${val} m`,
  },
];

export const filterFields: FilterField[] = [
  {
    key: "title.ilike",
    label: "Title",
    type: "text",
    placeholder: "Search quiz title",
  },
  {
    key: "type",
    label: "Type",
    type: "text",
    placeholder: "quiz / midterm / final",
  },
];