import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Session Monitoring";
export const apiPath = "/api/quiz-sessions";
const uiPath = "/admin/quiz-sessions";

export const breadcrumb = [{ name: "Quiz Sessions", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: "#", // Tidak ada add
  edit: (id: string) => `${uiPath}/${id}`, // Redirect ke detail
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "user_name", // Virtual Key
    title: "Student Name",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left font-medium",
    formatter: (_val: any, row: any) => row.user?.name || "-",
  },
  {
    key: "quiz_title", // Virtual Key
    title: "Quiz Title",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left text-xs",
    formatter: (_val: any, row: any) => row.quiz?.title || "-",
  },
  {
    key: "started_at",
    title: "Started At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
  {
    key: "finished_at",
    title: "Status", // Kita gunakan kolom finished_at untuk deteksi status
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-center",
    formatter: (val: string | null) => {
      if (val) {
        return <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-[10px] font-bold uppercase">Finished</span>;
      }
      return <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-[10px] font-bold uppercase animate-pulse">Ongoing</span>;
    }
  },
  {
    key: "score", // Asumsi nama field nilai adalah 'score' atau 'total_score'
    title: "Score",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-center font-bold",
    formatter: (val: number) => val !== undefined && val !== null ? val : "-",
  },
];

export const filterFields: FilterField[] = [
  // Filter berdasarkan User ID atau Quiz ID agak sulit jika backend belum support 'ilike' pada relation
  // Jadi kita pakai filter standar tanggal dulu
  {
    key: "created_at.gte",
    label: "Start Date",
    type: "date",
  },
];