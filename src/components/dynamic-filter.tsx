"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Select from "react-select";
import AsyncSelect from "react-select/async";

export interface DefaultOption {
    label: string;
    value: any;
}

export interface FilterField {
    key: string;
    label: string;
    type: 'text' | 'number' | 'currency' | 'date' | 'date_range' | 'select' | 'async-select';
    placeholder?: string;
    options?: DefaultOption[];
    getDataOptions?: (search?: string) => Promise<DefaultOption[]>;
}

interface FilterElementProps {
    filters: Record<string, any>;
    updateFilter: (newFilters: Record<string, any>) => void;
    handleReset: () => void;
    filterFields: FilterField[];
}

// 👇 1. TAMBAHKAN CUSTOM STYLES UNTUK SELECT 👇
const customSelectStyles = {
    control: (base: any, state: any) => ({
        ...base,
        backgroundColor: "#09090b", // bg-zinc-950
        borderColor: state.isFocused ? "#a855f7" : "#27272a", // focus ungu, default border-zinc-800
        color: "white",
        borderRadius: "0.5rem",
        boxShadow: "none",
        "&:hover": { borderColor: "#a855f7" },
    }),
    menu: (base: any) => ({
        ...base,
        backgroundColor: "#09090b",
        border: "1px solid #27272a",
        zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
        ...base,
        backgroundColor: state.isFocused ? "#27272a" : "#09090b",
        color: "white",
        cursor: "pointer",
        "&:active": { backgroundColor: "#3f3f46" },
    }),
    singleValue: (base: any) => ({ ...base, color: "white" }),
    input: (base: any) => ({ ...base, color: "white" }),
    placeholder: (base: any) => ({ ...base, color: "#a1a1aa" }), // text-zinc-400
};

export function DynamicFilter({
    filters,
    filterFields,
    updateFilter,
    handleReset,
}: FilterElementProps) {
    const [open, setOpen] = useState(false);
    const [localFilters, setLocalFilters] = useState<Record<string, any>>(filters);

    const handleChange = (key: string, value: any) => {
        setLocalFilters((prev) => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        updateFilter(localFilters);
        setOpen(false);
    };

    const resetFilters = () => {
        setLocalFilters({});
        handleReset();
        setOpen(false);
    };

    const activeFilterCount = Object.values(filters).reduce((count, val) => {
        if (val === null || val === undefined || val === "") return count;
        if (typeof val === "object" && val?.start === "" && val?.end === "") return count;
        return count + 1;
    }, 0);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="border-zinc-800 bg-transparent text-white hover:bg-zinc-900">
                    Filters
                    {activeFilterCount > 0 && (
                        <span className="ml-1 inline-flex items-center justify-center rounded-full bg-purple-600 px-2 py-0.5 text-xs font-semibold text-white">
                            {activeFilterCount}
                        </span>
                    )}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-white">Filter Data</DialogTitle>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {filterFields.map((field) => {
                        const value = localFilters[field.key] ?? "";
                        return (
                            <div key={field.key} className="grid gap-2">
                                <Label className="text-zinc-300">{field.label}</Label>

                                {/* 👇 2. TAMBAHKAN CLASS PADA INPUT BAWAAN 👇 */}
                                {["text", "number", "currency"].includes(field.type) && (
                                    <Input
                                        type={field.type === "currency" ? "number" : field.type}
                                        value={value}
                                        placeholder={field.placeholder}
                                        onChange={(e) => handleChange(field.key, e.target.value)}
                                        className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-purple-600"
                                    />
                                )}

                                {field.type === "date" && (
                                    <Input
                                        type="date"
                                        value={value}
                                        placeholder={field.placeholder}
                                        onChange={(e) => handleChange(field.key, e.target.value)}
                                        className="bg-zinc-950 border-zinc-800 text-white [color-scheme:dark] focus-visible:ring-purple-600"
                                    />
                                )}

                                {field.type === "date_range" && (
                                    <div className="flex gap-2">
                                        <Input
                                            type="date"
                                            value={value?.start || ""}
                                            placeholder="Start date"
                                            onChange={(e) => handleChange(field.key, { ...value, start: e.target.value })}
                                            className="bg-zinc-950 border-zinc-800 text-white [color-scheme:dark] focus-visible:ring-purple-600"
                                        />
                                        <Input
                                            type="date"
                                            value={value?.end || ""}
                                            placeholder="End date"
                                            onChange={(e) => handleChange(field.key, { ...value, end: e.target.value })}
                                            className="bg-zinc-950 border-zinc-800 text-white [color-scheme:dark] focus-visible:ring-purple-600"
                                        />
                                    </div>
                                )}

                                {/* 👇 3. TERAPKAN CUSTOM STYLES PADA SELECT 👇 */}
                                {field.type === "select" && (
                                    <Select
                                        styles={customSelectStyles}
                                        value={field.options?.find((opt) => opt.value === value) || null}
                                        onChange={(selected) => handleChange(field.key, selected?.value ?? "")}
                                        options={field.options}
                                        placeholder={field.placeholder || "Select"}
                                        isClearable
                                    />
                                )}

                                {field.type === "async-select" && (
                                    <AsyncSelect
                                        styles={customSelectStyles}
                                        defaultOptions
                                        value={value}
                                        cacheOptions
                                        loadOptions={field.getDataOptions}
                                        onChange={(selected) => handleChange(field.key, selected?.value ?? "")}
                                        placeholder={field.placeholder || "Search..."}
                                        isClearable
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="ghost" onClick={resetFilters} className="text-zinc-400 hover:text-white hover:bg-zinc-800">
                        Reset
                    </Button>
                    <Button onClick={applyFilters} className="bg-purple-600 hover:bg-purple-700 text-white">
                        Apply Filter
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}