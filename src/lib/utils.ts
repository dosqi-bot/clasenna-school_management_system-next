import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const customSelectStyles = {
  // 1. KOTAK INPUT UTAMA
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: "#ffffff00",
    borderColor: "#FFFFFF1A",
    color: "white",
    borderRadius: "0.5rem",
    minHeight: "2.5rem",
    fontSize: "14px",
    boxShadow: "none",
    "&:hover": {
      borderColor: "#ffffff",
    },
  }),
  // 2. MENU DROPDOWN
  menu: (base: any) => ({
    ...base,
    backgroundColor: "#09090b", // Background Menu Ungu Gelap
    border: "1px solid #313131",
    zIndex: 9999,
    fontSize: "14px",
    borderRadius: "0.5rem",
  }),
  // 3. ITEM PILIHAN
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: "#09090b",
    color: "white",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#7c3aed",
    },
  }),
  // 4. TEKS TERPILIH
  singleValue: (base: any) => ({
    ...base,
    color: "white",
  }),
  // 5. INPUT TEXT
  input: (base: any) => ({
    ...base,
    color: "white",
  }),
  // 6. PLACEHOLDER
  placeholder: (base: any) => ({
    ...base,
    color: "#a1a1aa",
  }),
};