import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QrCodeIcon } from "lucide-react";
import { FilterField } from "@/components/dynamic-filter";
import { DefaultColumnFormat } from "@/components/dynamic-table";
import { toTitleCase } from "@/lib/helper";

export const title = "QR Management";
export const apiPath = "/api/qrs";
const uiPath = "/admin/qrs";

export const breadcrumb = [{ name: "QR Code", href: uiPath }];

export const pageRoute = {
  list: uiPath,
  add: `${uiPath}/add`,
  edit: (id: string) => `${uiPath}/${id}/edit`,
  details: (id: string) => `${uiPath}/${id}`,
};

export const columnFormats: DefaultColumnFormat[] = [
  {
    key: "type",
    title: "Type",
    type: "text",
    sortable: true,
    textClassName: "mx-3 text-left uppercase font-bold text-xs",
    formatter: (value: string) => {
      let color = "bg-gray-100 text-gray-800";
      if (value === "attendance") color = "bg-blue-50 text-blue-500";
      if (value === "quiz") color = "bg-red-50 text-red-500";
      if (value === "expired") color = "bg-yellow-50 text-yellow-500";
      if (!value) return "-";
      return <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${color}`}>{value}</span>
    }
  },

  {
    key: "code",
    title: "Code",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (val: any) => toTitleCase(val) || "-",
  },

  {
    key: "learning_group_name",
    title: "Learning Group",
    type: "text",
    sortable: false,
    textClassName: "mx-3 text-left",
    formatter: (val: any) => toTitleCase(val) || "-",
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
    key: "expires_at",
    title: "Expires At",
    type: "date",
    sortable: true,
    textClassName: "mx-3 text-left text-xs",
    formatter: (val: string) => val ? new Date(val).toLocaleString('id-ID') : "-",
  },
  {
    key: "late_tolerance_minutes",
    title: "Tolerance (Min)",
    type: "number",
    sortable: true,
    textClassName: "text-center px-4",
    formatter: (val: any) => <div className="w-full text-center">{val || "-"}</div>,
  },
  {
    key: "view_qrs",
    title: "View QR",
    type: "html", // 👈 Ubah type dari number ke html
    sortable: false,
    textClassName: "text-center px-4",
    formatter: (_val: any, row: any) => {
      // Pastikan ada kode yang bisa di-generate
      if (!row.code) return <span>-</span>;

      return (
        <Dialog>
          {/* Tombol pemicu Pop-up */}
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="hover:bg-purple-900/40 w-8 h-8">
              <QrCodeIcon className="w-4 h-4 text-purple-400" />
            </Button>
          </DialogTrigger>

          {/* Isi Pop-up (Modal) - Disesuaikan dengan tema gelap Clasenna */}
          <DialogContent className="sm:max-w-sm bg-[#1a0b2e] border-purple-800/50 text-white">
            <DialogHeader>
              <DialogTitle className="text-center text-purple-100">
                QR Code: {row.learning_group_name || "Detail"}
              </DialogTitle>
            </DialogHeader>

            <div className="flex flex-col items-center justify-center p-6 space-y-6">
              {/* Pembungkus QR Code (wajib putih agar mudah di-scan oleh HP) */}
              <div className="p-4 bg-white rounded-xl shadow-lg shadow-purple-900/50">
                <QRCodeSVG
                  value={row.code}
                  size={200}
                  level="H" // High error correction, bagus kalau logo mau ditengah
                  includeMargin={false}
                />
              </div>

              {/* Menampilkan teks kode aslinya di bawah barcode */}
              <div className="bg-purple-950/50 border border-purple-800/50 px-4 py-2 rounded-lg w-full text-center">
                <p className="text-xs font-mono text-purple-300 break-all">
                  {row.code}
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      );
    },
  },
];

export const filterFields: FilterField[] = [
  {
    key: "type",
    label: "Type",
    type: "select",
    options: [
      { label: "Attendance", value: "attendance" },
      { label: "Quiz", value: "quiz" }
    ]
  },
];