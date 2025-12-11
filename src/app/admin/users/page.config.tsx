import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";

export const title = "User Management";

// 1. ALAMAT DATA (API / BACKEND)
// Pakai awalan slash '/' agar browser membacanya dari root (localhost:4000/api/users)
export const apiPath = "/api/users";

// 2. ALAMAT TAMPILAN (UI / FRONTEND)
// Ini alamat folder halaman admin Anda
const uiPath = "/admin/users";

export const breadcrumb = [{ name: "User Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  // Gunakan uiPath untuk navigasi halaman, bukan apiPath
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "name",
    title: "Name",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "email",
    title: "Email",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "role_name",
    title: "Role Name",
    type: "text",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "status",
    title: "status",
    type: "text",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "created_at",
    title: "Created At",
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
    key: "status.name.ilike",
    label: "Status",
    type: "text",
    placeholder: "Search by tenant",
  },
  {
    key: "created_at",
    label: "Created At",
    type: "date",
  },
];