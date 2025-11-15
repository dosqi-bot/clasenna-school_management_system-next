import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "Transaction Management";
export const apiPath = "transactions";

export const breadcrumb = [{ name: "Transaction Management", href: apiPath }];

export const pageRoute = {
  list: `/admin/${apiPath}`,
  add: `/admin/${apiPath}/add`,
  edit: (id: string) => `/admin/${apiPath}/${id}/edit`,
  details: (id: string) => `/admin/${apiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "trans_code",
    title: "Trans Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "ammount",
    title: "Ammount",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "reference_code",
    title: "Reference Code",
    type: "text",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "transaction_code",
    title: "Transaction Code",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "paid_at",
    title: "Paid At",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "payment_method",
    title: "Payment Method",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "created_at",
    title: "Created At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "update_at",
    title: "Update At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
];

export const filterFields: FilterField[] = [
  {
    key: "users.name.ilike",
    label: "Name",
    type: "text",
    placeholder: "Search by name",
  },
  {
    key: "email.ilike",
    label: "Email",
    type: "text",
    placeholder: "Search by email",
  },
  {
    key: "roles.name.ilike",
    label: "Role Name",
    type: "text",
    placeholder: "Search by role",
  },
  {
    key: "tenants.name.ilike",
    label: "Tenant Name",
    type: "text",
    placeholder: "Search by tenant",
  },
  {
    key: "created_at",
    label: "Created At",
    type: "date",
  },
];
