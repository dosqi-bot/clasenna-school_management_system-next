"use client";

import { useState } from "react";
import { Search, Edit2, Trash2, UserPlus } from "lucide-react";
import Sidebar from "@/components/layouts/Sidebar";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import Table from "@/components/ui/TableOne";

interface Teacher {
  id: number;
  name: string;
  email: string;
  grade: string;
  status: "Active" | "Inactive";
}

const studentsData: Teacher[] = [
  { id: 1, name: "Andi Pratama", email: "andi@gmail.com", grade: "XII IPA 1", status: "Active" },
  { id: 2, name: "Budi Santoso", email: "budi@gmail.com", grade: "XI IPS 2", status: "Inactive" },
  { id: 3, name: "Citra Ayu", email: "citra@gmail.com", grade: "X IPA 3", status: "Active" },
  { id: 4, name: "Dewi Lestari", email: "dewi@gmail.com", grade: "XII IPS 1", status: "Active" },
  { id: 5, name: "Eko Wibowo", email: "eko@gmail.com", grade: "XI IPA 2", status: "Inactive" },
];

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStudents = studentsData.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Section */}
      <div className="flex flex-col flex-1">
        <Header />

        {/* Content Area */}
        <main className="flex-1 p-6 space-y-6">
          {/* Header Section */}
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800">Teachers</h1>
            <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition">
              <UserPlus size={18} />
              Add Teacher
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>

          {/* Table Section */}
          <Table students={filteredStudents} />
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
