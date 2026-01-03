"use client";

import { NavMain } from "@/components/nav-main";
import {
  LayoutDashboard,
  Users,
  Shield,
  Building,
  CalendarCheck,
  Package,
  CreditCard,
  Barcode,
  UserCheck,
  ClipboardCheck,
  FileQuestion,
  Clock,
} from "lucide-react";

interface UserData {
  id: string;
  name: string;
  email: string;
}

export function getSidebar(pathname: string, user?: UserData) {
  return {
    user: {
      name: user?.name ?? "Guest",
      email: user?.email ?? "-",
      avatar: "",
    },
    projects: [
      {
        title: "Dashboard",
        url: "/",
        icon: LayoutDashboard, // Lebih spesifik untuk dashboard
        isActive: pathname === "/",
      },
      {
        title: "User",
        url: "/admin/users",
        icon: Users, // Ikon untuk multiple users
        isActive: pathname === "/admin/users",
      },
      {
        title: "Role",
        url: "/admin/roles",
        icon: Shield, // Melambangkan peran/otoritas
        isActive: pathname === "/admin/roles",
      },
      {
        title: "Institution",
        url: "/admin/institutions",
        icon: Building, // Representasi institusi/bangunan
        isActive: pathname === "/admin/institutions",
      },
      {
        title: "Subscription",
        url: "/admin/subscriptions",
        icon: CalendarCheck, // Berhubungan dengan masa aktif/langganan
        isActive: pathname === "/admin/subscriptions",
      },
      {
        title: "Plan",
        url: "/admin/plans",
        icon: Package, // Paket/rencana
        isActive: pathname === "/admin/plans",
      },
      {
        title: "Transaction",
        url: "/admin/transactions",
        icon: CreditCard, // Transaksi pembayaran
        isActive: pathname === "/admin/transactions",
      },
      {
        title: "Barcode",
        url: "/admin/barcodes",
        icon: Barcode, // Spesifik untuk barcode
        isActive: pathname === "/admin/barcodes",
      },
      {
        title: "Learning Group Members",
        url: "/admin/learning-group-members",
        icon: UserCheck, // Anggota yang terverifikasi/dikonfirmasi
        isActive: pathname === "/admin/learning-group-members",
      },
      {
        title: "Attendance Logs",
        url: "/admin/attendance-logs",
        icon: ClipboardCheck, // Checklist presensi
        isActive: pathname === "/admin/attendance-logs",
      },
      {
        title: "Learning Group",
        url: "/admin/learning-groups",
        icon: Users, // Grup pengguna
        isActive: pathname === "/admin/learning-groups",
      },
      {
        title: "Quizzes",
        url: "/admin/quizzes",
        icon: FileQuestion, // File dengan tanda tanya (kuis)
        isActive: pathname === "/admin/quizzes",
      },
      {
        title: "Quiz Sessions",
        url: "/admin/quiz-sessions",
        icon: Clock, // Sesi/waktu
        isActive: pathname === "/admin/quiz-sessions",
      },
    ],
    navMain: [],
    // # For Sub Menu
    // navMain: [
    //   {
    //     title: "Master Data",
    //     url: "#",
    //     icon: Layers,
    //     isActive: ["/admin/users", "/admin/roles"].some((path) =>
    //       pathname.startsWith(path)
    //     ),
    //     items: [
    //       {
    //         title: "User",
    //         url: "/admin/users",
    //         isActive: pathname === "/admin/users",
    //       },
    //       {
    //         title: "Role",
    //         url: "/admin/roles",
    //         isActive: pathname === "/admin/roles",
    //       },
    //     ],
    //   },
    // ],
  };
}
