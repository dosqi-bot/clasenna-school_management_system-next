"use client";

import { hasPermission } from "@/lib/permission/check";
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
  BookOpenIcon,
  Book,
  GraduationCap,
  Layers,
} from "lucide-react";


interface UserData {
  id: string;
  name: string;
  email: string;
  role?: {
    name: string;
  };
}

export function getSidebar(pathname: string, user?: UserData) {
  const isActive = (url: string) => pathname === url || pathname.startsWith(`${url}/`);

  const isSuperAdmin = user?.role?.name?.toLowerCase() === "super admin";


  const superAdminOnlyUrls = [
    "/admin/roles",
    "/admin/institutions",
    "/admin/subscriptions",
    "/admin/plans",
    "/admin/transactions",
  ];

  const projects = [
    {
      title: "Dashboard",
      url: "/admin",
      icon: LayoutDashboard,
      isActive: pathname === "/admin" || pathname === "/",
    },
  ].filter(item => hasPermission("dashboard:get-all") || true);

  const navMain = [
    {
      title: "User Management",
      url: "#",
      icon: Users,
      items: [
        {
          title: "User List",
          url: "/admin/users",
          permission: "users:get-all",
        },
        {
          title: "Role & Permission",
          url: "/admin/roles",
          permission: "roles:get-all",
        },
      ].filter(sub => {
        // Jika URL masuk daftar sensitif DAN bukan super admin, sembunyikan!
        if (superAdminOnlyUrls.includes(sub.url) && !isSuperAdmin) return false;
        return !sub.permission || hasPermission(sub.permission);
      }),
    },
    {
      title: "Academic Setup",
      url: "#",
      icon: Building,
      items: [
        {
          title: "Institution",
          url: "/admin/institutions",
          permission: "institutions:get-all",
        },
        {
          title: "Learning Group",
          url: "/admin/learning-groups",
          permission: "learning-groups:get-all",
        },
        {
          title: "QR Codes",
          url: "/admin/qrs",
          permission: "qrs:get-all",
        },
      ].filter(sub => {
        if (superAdminOnlyUrls.includes(sub.url) && !isSuperAdmin) return false;
        return !sub.permission || hasPermission(sub.permission);
      }),
    },
    {
      title: "Learning Content",
      url: "#",
      icon: BookOpenIcon,
      items: [
        {
          title: "Resources",
          url: "/admin/learning-resources",
          permission: "learning-resources:get-all",
        },
        {
          title: "Members",
          url: "/admin/learning-group-members",
          permission: "learning-group-members:get-all",
        },
        {
          title: "Attendance Logs",
          url: "/admin/attendance-logs",
          permission: "attendance-logs:get-all",
        },
      ].filter(sub => {
        if (superAdminOnlyUrls.includes(sub.url) && !isSuperAdmin) return false;
        return !sub.permission || hasPermission(sub.permission);
      }),
    },
    {
      title: "Examination",
      url: "#",
      icon: FileQuestion,
      items: [
        {
          title: "Quizzes",
          url: "/admin/quizzes",
          permission: "quizzes:get-all",
        },
        {
          title: "Quiz Sessions",
          url: "/admin/quiz-sessions",
          permission: "quiz-sessions:get-all",
        },
      ].filter(sub => {
        if (superAdminOnlyUrls.includes(sub.url) && !isSuperAdmin) return false;
        return !sub.permission || hasPermission(sub.permission);
      }),
    },
    {
      title: "Billing & Plans",
      url: "#",
      icon: CreditCard,
      items: [
        {
          title: "Subscription",
          url: "/admin/subscriptions",
          permission: "subscriptions:get-all",
        },
        {
          title: "Plan List",
          url: "/admin/plans",
          permission: "plans:get-all",
        },
        {
          title: "Transactions",
          url: "/admin/transactions",
          permission: "transactions:get-all",
        },
      ].filter(sub => {
        if (superAdminOnlyUrls.includes(sub.url) && !isSuperAdmin) return false;
        return !sub.permission || hasPermission(sub.permission);
      }),
    },
  ].filter(group => group.items.length > 0);

  return {
    user: {
      name: user?.name ?? "Guest",
      email: user?.email ?? "-",
      avatar: "",
    },
    projects: projects,
    navMain: navMain,
  };
}