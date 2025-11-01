"use client";

import { Edit2, Trash2 } from "lucide-react";

export default function Table({ students }) {
  return (
    <div className="overflow-x-aßuto bg-white rounded-xl shadow-md">
      <table className="min-w-full text-left border-collapse">
        <thead className="bg-blue-50">
          <tr>
            <th className="py-3 px-6 text-sm font-semibold text-gray-600">#</th>
            <th className="py-3 px-6 text-sm font-semibold text-gray-600">Name</th>
            <th className="py-3 px-6 text-sm font-semibold text-gray-600">Email</th>
            <th className="py-3 px-6 text-sm font-semibold text-gray-600">Class</th>
            <th className="py-3 px-6 text-sm font-semibold text-gray-600">Status</th>
            <th className="py-3 px-6 text-sm font-semibold text-gray-600 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.length > 0 ? (
            students.map((student, index) => (
              <tr
                key={student.id}
                className="border-b hover:bg-gray-50 transition"
              >
                <td className="py-3 px-6 text-gray-700">{index + 1}</td>
                <td className="py-3 px-6 font-medium text-gray-800">
                  {student.name}
                </td>
                <td className="py-3 px-6 text-gray-600">{student.email}</td>
                <td className="py-3 px-6 text-gray-600">{student.grade}</td>
                <td className="py-3 px-6">
                  <span
                    className={`px-3 py-1 text-sm font-medium rounded-full ${
                      student.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {student.status}
                  </span>
                </td>
                <td className="py-3 px-6 flex justify-center gap-3">
                  <button className="text-blue-600 hover:text-blue-800">
                    <Edit2 size={18} />
                  </button>
                  <button className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="text-center py-6 text-gray-500">
                No students found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
