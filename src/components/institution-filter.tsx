"use client";

import { useEffect, useState } from "react";
import AsyncSelect from "react-select/async";

// --- CUSTOM STYLES (Tema Ungu Gelap) ---
const customStyles = {
    control: (base: any, state: any) => ({
        ...base,
        backgroundColor: "#2e1065", // Ungu Gelap
        borderColor: state.isFocused ? "#a855f7" : "#581c87",
        color: "white",
        borderRadius: "0.5rem",
        minHeight: "2.5rem",
        fontSize: "0.875rem",
        boxShadow: "none",
        minWidth: "250px", // Lebar minimum agar pas
        "&:hover": { borderColor: "#a855f7" },
    }),
    menu: (base: any) => ({
        ...base,
        backgroundColor: "#2e1065",
        border: "1px solid #581c87",
        zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
        ...base,
        backgroundColor: state.isFocused ? "#5b21b6" : "#2e1065",
        color: "white",
        cursor: "pointer",
    }),
    singleValue: (base: any) => ({ ...base, color: "white" }),
    input: (base: any) => ({ ...base, color: "white" }),
    placeholder: (base: any) => ({ ...base, color: "#c4b5fd" }),
};

interface Props {
    onSelect: (id: string | null) => void;
}

export function InstitutionFilter({ onSelect }: Props) {
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);

    const getSafeToken = () => {
        try {
            const raw = localStorage.getItem("user_data");
            if (!raw) return "";
            return JSON.parse(raw).token || "";
        } catch {
            return "";
        }
    };

    // 1. Cek Role User Saat Component Dimuat
    useEffect(() => {
        try {
            const raw = localStorage.getItem("user_data");
            if (raw) {
                const data = JSON.parse(raw);
                // Sesuaikan logika ini dengan struktur role di database Anda
                // Contoh: role.name === "Super Admin" atau role.id === 1
                const roleName = data.role?.name || data.user?.role?.name || "";

                // Ubah string ini sesuai nama role Super Admin di DB Anda
                if (roleName.toLowerCase() === "super admin" || roleName.toLowerCase() === "owner") {
                    setIsSuperAdmin(true);
                }
            }
        } catch (e) {
            console.error(e);
        }
    }, []);

    // 2. Fungsi Load Data Institusi (API)
    const loadOptions = async (inputValue: string) => {
        const token = getSafeToken();
        if (!token) return [];

        try {
            const url = new URL(`/api/institutions`, window.location.origin);
            url.searchParams.append("limit", "20");
            url.searchParams.append("status", "active");
            if (inputValue) url.searchParams.append("name.ilike", inputValue);

            const res = await fetch(url.toString(), {
                headers: { Authorization: `Bearer ${token}` },
            });
            const json = await res.json();

            const list = Array.isArray(json.data) ? json.data : json.data?.data || [];

            return list.map((item: any) => ({
                label: item.name,
                value: item.id,
            }));
        } catch (error) {
            return [];
        }
    };

    // JIKA BUKAN SUPER ADMIN: JANGAN TAMPILKAN APAPUN
    // if (!isSuperAdmin) return null;

    // return (
    //     <div className="flex items-center gap-2">
    //         <span className="text-sm font-medium text-zinc-400">Filter:</span>
    //         <AsyncSelect
    //             styles={customStyles}
    //             cacheOptions
    //             defaultOptions
    //             loadOptions={loadOptions}
    //             placeholder="Semua Institusi"
    //             isClearable
    //             onChange={(option: any) => onSelect(option?.value || null)}
    //         />
    //     </div>
    // );
}