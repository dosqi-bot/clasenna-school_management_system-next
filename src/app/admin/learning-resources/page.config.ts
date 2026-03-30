export const title = "Learning Resource";

export const pageRoute = {
  list: "/admin/learning-resources",
  add: "/admin/learning-resources/add",
  edit: (id: string) => `/admin/learning-resources/${id}/edit`,
  detail: (id: string) => `/admin/learning-resources/${id}`,
  // 👇 Tambahan 'details' agar sesuai dengan interface IRoute template Anda
  details: (id: string) => `/admin/learning-resources/${id}`, 
};

export const apiPath = "/api/learning-resources";

export const breadcrumb = [
  { name: "Dashboard", href: "/admin" },
  { name: title, href: pageRoute.list },
];

// 👇 Tambahan 'as const' agar TypeScript mengenali tipe spesifiknya
export const filterFields = [
  { key: "title.ilike", label: "Search Title", type: "text" as const },
  { key: "type", label: "Type", type: "text" as const }
];

// 👇 Tambahan 'as const' pada columnFormats
export const columnFormats = [
  { key: "title", title: "Title", type: "text" as const, sortable: true },
  { key: "type", title: "Type", type: "text" as const, sortable: true },
  { key: "file_url", title: "File/URL", type: "text" as const, sortable: false },
];