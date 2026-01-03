import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "Institution Management";

// 1. ALAMAT API (BACKEND)
// Digunakan untuk fetch data ke /api/institutions
export const apiPath = "/api/institutions";

// 2. ALAMAT TAMPILAN (UI / FRONTEND)
// Digunakan untuk navigasi browser (router.push)
const uiPath = "/admin/institutions";

export const breadcrumb = [{ name: "Institution Management", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  // Gunakan uiPath agar linknya benar: /admin/institutions/123/edit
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
    formatter: (val: string) => toTitleCase(val) || "-",
  },
  {
    key: "email",
    title: "Email",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "address",
    title: "Address",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "status",
    title: "Status",
    type: "text",
    sortable: false,
    textClassName: "text-left",
  },
  {
    key: "latitude",
    title: "Latitude",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "longitude",
    title: "Longitude",
    type: "number",
    sortable: true,
    textClassName: "mx-3 text-left",
  },
  {
    key: "radius_in_mater",
    title: "Radius (m)",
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
];

export const filterFields: FilterField[] = [
  {
    key: "name.ilike",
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
    key: "address.ilike",
    label: "Address",
    type: "text",
    placeholder: "Search by address",
  },
  {
    key: "status.ilike",
    label: "Status",
    type: "text",
    placeholder: "Search by status",
  },
  {
    key: "created_at",
    label: "Created At",
    type: "date",
  },
];