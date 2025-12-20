import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Plan Management";
export const apiPath = "/api/plans"; // API Next.js Local
const uiPath = "/admin/plans";      // URL Browser

export const breadcrumb = [{ name: "Plan Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "name",
    title: "Plan Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
  },
  {
    key: "price",
    title: "Price",
    type: "number", // Nanti akan diformat angka
    sortable: true,
    textClassName: "mx-3 text-left",
    formatter: (value) =>
      new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(value),
  },
  {
    key: "duration_in_days",
    title: "Duration (Days)",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "description",
    title: "Description",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left truncate max-w-xs", // Truncate biar tidak kepanjangan
  },
];

export const filterFields: FilterField[] = [
  {
    key: "name.ilike",
    label: "Plan Name",
    type: "text",
    placeholder: "Search plan name",
  },
];