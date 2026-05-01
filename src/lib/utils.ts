import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { StylesConfig } from "react-select"

type SelectOption = { label: string; value: string | number };

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const customSelectStyles: StylesConfig<SelectOption, false> = {
  control: (base) => ({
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
  menu: (base) => ({
    ...base,
    backgroundColor: "#09090b",
    border: "1px solid #313131",
    zIndex: 9999,
    fontSize: "14px",
    borderRadius: "0.5rem",
  }),
  option: (base) => ({
    ...base,
    backgroundColor: "#09090b",
    color: "white",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#7c3aed",
    },
  }),
  singleValue: (base) => ({
    ...base,
    color: "white",
  }),
  input: (base) => ({
    ...base,
    color: "white",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#a1a1aa",
  }),
};

export const parseResponseData = (json: any): any[] => {
  if (!json) return [];
  if (Array.isArray(json)) return json;
  if (json.data && Array.isArray(json.data)) return json.data;
  if (json.data?.data && Array.isArray(json.data.data)) return json.data.data;
  if (json.results && Array.isArray(json.results)) return json.results;
  return [];
};
