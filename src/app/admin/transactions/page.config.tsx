import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Transaction Management";
export const apiPath = "/api/transactions";
const uiPath = "/admin/transactions";

export const breadcrumb = [{ name: "Transaction Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "trans_code",
    title: "Transaksi Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
  },
  {
    key: "reference_code",
    title: "Ref Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left font-medium",
  },

  {
    key: "amount",
    title: "Amount",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left",
    formatter: (value) =>
      new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(value),
  },
  {
    key: "payment_method",
    title: "Method",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
  },
  {
    key: "transaction_type",
    title: "Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left capitalize",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "reference_code.ilike",
    label: "Ref Code",
    type: "text",
    placeholder: "Search Ref Code",
  },
  {
    key: "transaction_type",
    label: "Type",
    type: "text",
    placeholder: "subscription",
  },
];