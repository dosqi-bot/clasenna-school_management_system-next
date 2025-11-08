"use client";

import { Home, Users, BookOpen, Settings, Users2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Dashboard", icon: <Home className="w-5 h-5" />, href: "/dashboard" },
  {
    name: "Students",
    icon: <Users className="w-5 h-5" />,
    href: "/admin/students",
  },
  {
    name: "Teachers",
    icon: <Users2 className="w-5 h-5" />,
    href: "/admin/teachers",
  },
  {
    name: "Settings",
    icon: <Settings className="w-5 h-5" />,
    href: "/admin/settings",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-700 to-blue-900 text-white flex flex-col">
      {/* Logo Section */}
      <div className="p-6 text-2xl font-bold border-b border-blue-600">
        SMS Dashboard
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition ${
                active
                  ? "bg-blue-600 text-white font-semibold shadow-md"
                  : "hover:bg-blue-800 text-gray-200"
              }`}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-blue-700 text-sm text-gray-300">
        Logged in as Admin
      </div>
    </aside>
  );
}
